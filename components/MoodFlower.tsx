"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { getMoodColor, PETAL_OPTIONS, FlowerStage } from "@/lib/mood-constants";

const STAGES: FlowerStage[] = [
    { width: 0.9,  sharpness: 4.0, size: 1.0, tipArea: 100 },  // low pleasant: leaf/eye shape, sharp tip
    { width: 1.05, sharpness: 2.5, size: 1.0, tipArea: 96  },
    { width: 1.2,  sharpness: 0.1, size: 1.0, tipArea: 0   },  // mid: medium oval, round tip
    { width: 1.4,  sharpness: 0.1, size: 1.0, tipArea: 0   },
    { width: 1.6,  sharpness: 0.1, size: 1.0, tipArea: 0   },  // high pleasant: wide oval, very round tip
];

const MAX_IDX = STAGES.length - 1;

// Returns float indices so callers can interpolate between adjacent stages
// instead of snapping. Mid-drag this is what makes the motion feel continuous.
function valueToIndices(value?: { x: number; y: number }) {
    if (!value) return { pIdx: 2, eIdx: 2 };
    return {
        pIdx: clamp((value.x / 10) * MAX_IDX, 0, MAX_IDX),
        eIdx: clamp((value.y / 10) * MAX_IDX, 0, MAX_IDX),
    };
}

function lerp(a: number, b: number, t: number) {
    return a + (b - a) * t;
}

function lerpStage(idx: number): FlowerStage {
    const lo = Math.floor(idx);
    const hi = Math.min(MAX_IDX, lo + 1);
    const t = idx - lo;
    const a = STAGES[lo];
    const b = STAGES[hi];
    return {
        width:     lerp(a.width,     b.width,     t),
        sharpness: lerp(a.sharpness, b.sharpness, t),
        size:      lerp(a.size,      b.size,      t),
        tipArea:   lerp(a.tipArea,   b.tipArea,   t),
    };
}

function lerpPetalOption(idx: number) {
    const lo = Math.floor(idx);
    const hi = Math.min(MAX_IDX, lo + 1);
    const t = idx - lo;
    return lerp(PETAL_OPTIONS[lo], PETAL_OPTIONS[hi], t);
}

interface MoodFlowerProps {
    value?: { x: number; y: number };
    onMoodChange?: (val: { x: number; y: number }) => void;
}

export function MoodFlower({ value, onMoodChange }: MoodFlowerProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [dimensions, setDimensions] = useState({ width: 300, height: 300 });

    // Animation targets — read directly by rAF loop, no React state needed
    const energyRef = useRef(2);
    const pleasantnessRef = useRef(2);

    // Sync animation targets from controlled value prop (refs only, no setState → no re-render)
    useEffect(() => {
        const { pIdx, eIdx } = valueToIndices(value);
        pleasantnessRef.current = pIdx;
        energyRef.current = eIdx;
    }, [value?.x, value?.y]); // eslint-disable-line react-hooks/exhaustive-deps

    const animValues = useRef({
        petalCount: 5,
        width: 1.6,
        sharpness: 3.6,
        size: 1.0,
        tipArea: 96,
        color: "#61899B",
    });

    const requestRef = useRef<number>(0);
    const lastFrameTimeRef = useRef<number>(0);
    const touchStart = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
        if (!containerRef.current) return;
        const updateDimensions = () => {
            if (containerRef.current) {
                const { clientWidth, clientHeight } = containerRef.current;
                const size = Math.min(clientWidth, clientHeight);
                setDimensions(prev => (prev.width === size ? prev : { width: size, height: size }));
            }
        };
        const observer = new ResizeObserver(updateDimensions);
        observer.observe(containerRef.current);
        updateDimensions();
        return () => observer.disconnect();
    }, []);

    const draw = useCallback((now: number) => {
        const canvas = canvasRef.current;
        if (!canvas) {
            requestRef.current = requestAnimationFrame(draw);
            return;
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Time-based interpolation — feels the same regardless of framerate.
        // Cap dt at 100ms so a backgrounded tab doesn't cause a huge jump on resume.
        const last = lastFrameTimeRef.current || now;
        const dt = Math.min(0.1, (now - last) / 1000);
        lastFrameTimeRef.current = now;

        const targetStage = lerpStage(pleasantnessRef.current);
        const targetPetal = lerpPetalOption(energyRef.current);

        const pVal = (pleasantnessRef.current / MAX_IDX) * 10;
        const eVal = (energyRef.current / MAX_IDX) * 10;
        const targetColor = getMoodColor(pVal, eVal);

        // Half-life based easing: 1 - exp(-dt / halflife).
        // ~7 Hz convergence for stage props, ~5 Hz for petal count.
        const stageFactor = 1 - Math.exp(-dt * 7);
        const petalFactor = 1 - Math.exp(-dt * 5);
        const av = animValues.current;

        av.petalCount += (targetPetal - av.petalCount) * petalFactor;
        av.width += (targetStage.width - av.width) * stageFactor;
        av.sharpness += (targetStage.sharpness - av.sharpness) * stageFactor;
        av.size += (targetStage.size - av.size) * stageFactor;
        av.tipArea += (targetStage.tipArea - av.tipArea) * stageFactor;
        av.color = interpolateColor(av.color, targetColor, stageFactor);

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const { width: pWidth, height: pHeight } = canvas;
        const center = { x: pWidth / 2, y: pHeight / 2 };

        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        const baseAmplitude = (pWidth / 2 - 40) * av.size;
        const k = Math.ceil(av.petalCount);
        const petalHalfAngle = (Math.PI / 6) * av.width;
        const steps = 40;
        const angleIncrement = 2.0 / steps;

        for (let pIdx = 0; pIdx < k; pIdx++) {
            const visibility = Math.max(0, Math.min(1, av.petalCount - pIdx));
            if (visibility <= 0) continue;

            const rotation = (2 * Math.PI / av.petalCount) * pIdx + (Math.PI / 6);
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 255, 255, ${visibility})`;

            for (let i = 0; i <= steps; i++) {
                const t = i * angleIncrement - 1;
                const cosVal = Math.cos(t * Math.PI / 2);
                let r = 0;

                if (av.tipArea > 50) {
                    const tipP = 1 - Math.abs(t);
                    const pow = 10 - (av.tipArea - 10) * 8.5 / 90;
                    const tipF = Math.pow(tipP, pow);
                    r = cosVal * (1 - tipF) + Math.pow(cosVal, av.sharpness) * tipF;
                } else {
                    if (av.sharpness <= 1.0) {
                        const tri = 1 - Math.abs(t);
                        const tMorph = Math.max(0, Math.min(1, (av.sharpness - 0.3) / 0.7));
                        r = cosVal * (1 - tMorph) + tri * tMorph;
                    } else {
                        r = Math.pow(1 - Math.abs(t), av.sharpness);
                    }
                }

                const radius = baseAmplitude * r;
                const theta = t * petalHalfAngle + rotation;
                const x = center.x + radius * Math.cos(theta);
                const y = center.y + radius * Math.sin(theta);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }

        requestRef.current = requestAnimationFrame(draw);
    }, []);

    useEffect(() => {
        lastFrameTimeRef.current = 0;
        requestRef.current = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(requestRef.current);
    }, [draw]);

    const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
        const clientX = 'touches' in e ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = 'touches' in e ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;
        
        const startX = value?.x ?? 5;
        const startY = value?.y ?? 5;
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;

        // Use a multiplier to make dragging feel more responsive (e.g. dragging half screen goes full range)
        const sensitivity = 1.5;

        // rAF-throttled — high-DPI mice fire 500+ events/sec; without this the
        // parent state churns faster than its CSS transitions can settle, which
        // shows up as a flicker on the bg color and stepped flower motion.
        let pendingFrame: number | null = null;
        let pendingX = startX;
        let pendingY = startY;

        const handleMove = (moveEvent: MouseEvent | TouchEvent) => {
            const currentClientX = 'touches' in moveEvent ? (moveEvent as TouchEvent).touches[0].clientX : (moveEvent as MouseEvent).clientX;
            const currentClientY = 'touches' in moveEvent ? (moveEvent as TouchEvent).touches[0].clientY : (moveEvent as MouseEvent).clientY;

            const diffX = currentClientX - clientX;
            const diffY = currentClientY - clientY;

            const deltaX = (diffX / rect.width) * 10 * sensitivity;
            // Negative because Y goes up (screen Y goes down)
            const deltaY = -(diffY / rect.height) * 10 * sensitivity;

            pendingX = Math.max(0, Math.min(10, startX + deltaX));
            pendingY = Math.max(0, Math.min(10, startY + deltaY));

            if (pendingFrame !== null) return;
            pendingFrame = requestAnimationFrame(() => {
                pendingFrame = null;
                onMoodChange?.({ x: pendingX, y: pendingY });
            });
        };

        const handleUp = () => {
            if (pendingFrame !== null) {
                cancelAnimationFrame(pendingFrame);
                pendingFrame = null;
            }
            // Snap to the nearest stage on release so the flower doesn't stay
            // parked in a half-state. The rAF lerp animates the visuals to
            // this new target smoothly.
            const snap = (val: number) => Math.round((val / 10) * MAX_IDX) / MAX_IDX * 10;
            onMoodChange?.({ x: snap(pendingX), y: snap(pendingY) });
            window.removeEventListener('mousemove', handleMove);
            window.removeEventListener('mouseup', handleUp);
            window.removeEventListener('touchmove', handleMove);
            window.removeEventListener('touchend', handleUp);
        };

        window.addEventListener('mousemove', handleMove);
        window.addEventListener('mouseup', handleUp);
        window.addEventListener('touchmove', handleMove, { passive: false });
        window.addEventListener('touchend', handleUp);
    };

    return (
        <div
            ref={containerRef}
            className="w-full h-full cursor-grab active:cursor-grabbing touch-none flex items-center justify-center overflow-hidden"
            onTouchStart={handleTouchStart}
            onMouseDown={handleTouchStart}
        >
            <canvas
                ref={canvasRef}
                width={dimensions.width * 2}
                height={dimensions.height * 2}
                style={{ width: dimensions.width, height: dimensions.height, maxWidth: '100%', maxHeight: '100%' }}
                className="pointer-events-none"
            />
        </div>
    );
}

const clamp = (val: number, min: number, max: number) => Math.min(Math.max(val, min), max);

function interpolateColor(color1: string, color2: string, factor: number) {
    if (factor === 0) return color1;
    if (factor === 1) return color2;
    const r1 = parseInt(color1.substring(1, 3), 16), g1 = parseInt(color1.substring(3, 5), 16), b1 = parseInt(color1.substring(5, 7), 16);
    const r2 = parseInt(color2.substring(1, 3), 16), g2 = parseInt(color2.substring(3, 5), 16), b2 = parseInt(color2.substring(5, 7), 16);
    const r = Math.round(r1 + factor * (r2 - r1)), g = Math.round(g1 + factor * (g2 - g1)), b = Math.round(b1 + factor * (b2 - b1));
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
