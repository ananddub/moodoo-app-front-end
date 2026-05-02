"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Cell } from 'recharts';
import { Share2, Lock, Send } from "lucide-react";
import { MoodResponse, MoodAnalysis } from "@/types/api";
import { moodService } from "@/services/mood";
import { reflectionService } from "@/services/reflections";
import { getMoodDescription } from "@/lib/mood-constants";
import { FLAGS } from "@/lib/feature-flags";

interface MyMoodDetailsProps {
    latestMood: MoodResponse | null;
    history: MoodResponse[];
    workspaceId?: string;
    onShare?: () => void;
}

// Time-bucket labels for the x-axis of the spike charts
const TIME_LABELS = ['6:00am', '9:00am', '12:00pm', '6:00pm', '12:00am'];

const DAY_OPTIONS: { label: string; value: number }[] = [
    { label: 'Last 7 Days', value: 7 },
    { label: 'Last 30 Days', value: 30 },
    { label: 'All Time', value: 0 },
];

export function MyMoodDetails({ latestMood, history, workspaceId, onShare }: MyMoodDetailsProps) {
    const hasData = !!latestMood;
    const [reflectionBody, setReflectionBody] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [savedOk, setSavedOk] = useState(false);
    const [selectedDays, setSelectedDays] = useState(30);
    const [myAnalysis, setMyAnalysis] = useState<MoodAnalysis | null>(null);

    useEffect(() => {
        if (!workspaceId) return;
        moodService.getMyAnalysis(workspaceId, selectedDays)
            .then(res => { if (res.successfully && res.data) setMyAnalysis(res.data); })
            .catch(() => {});
    }, [workspaceId, selectedDays]);

    const handleSaveReflection = async () => {
        if (!workspaceId || !reflectionBody.trim() || isSaving) return;
        setIsSaving(true);
        try {
            await reflectionService.create({ body: reflectionBody.trim(), workspace_id: workspaceId });
            setReflectionBody('');
            setSavedOk(true);
            setTimeout(() => setSavedOk(false), 2500);
        } catch (err) {
            console.error('Failed to save reflection', err);
        } finally {
            setIsSaving(false);
        }
    };

    const avgPleasantness = useMemo(() => {
        if (!history.length) return 0;
        return +(history.reduce((acc, h) => acc + (h.x ?? 0), 0) / history.length).toFixed(1);
    }, [history]);

    const avgEnergy = useMemo(() => {
        if (!history.length) return 0;
        return +(history.reduce((acc, h) => acc + (h.y ?? 0), 0) / history.length).toFixed(1);
    }, [history]);

    // Build spike chart data bucketed into 5 time slots
    const spikeData = useMemo(() => {
        const buckets: { label: string; pleasantness: number; energy: number }[] = TIME_LABELS.map(label => ({
            label,
            pleasantness: 0,
            energy: 0,
        }));

        history.forEach(h => {
            if (!h.created_at) return;
            const hour = new Date(h.created_at).getHours();
            const bucket =
                hour < 9 ? 0 :
                hour < 12 ? 1 :
                hour < 18 ? 2 :
                hour < 21 ? 3 : 4;
            // take max in the bucket so spikes are visible
            buckets[bucket].pleasantness = Math.max(buckets[bucket].pleasantness, h.x ?? 0);
            buckets[bucket].energy = Math.max(buckets[bucket].energy, h.y ?? 0);
        });

        return buckets;
    }, [history]);

    return (
        <div className="w-full">
            <Accordion type="single" collapsible defaultValue="my-mood">
                <AccordionItem value="my-mood" className="border-none">

                    {/* Header */}
                    <AccordionTrigger className="px-4 py-4 hover:no-underline bg-[#121212] rounded-[8px] data-[state=open]:rounded-b-none transition-all [&>svg]:hidden">
                        <div className="flex items-center justify-between w-full">
                            <span className="font-bold text-sm text-white tracking-tight">My Mood</span>
                            <div className="flex items-center justify-center w-6 h-6">
                                <div className="w-3.5 h-0.5 bg-white/80 rounded-full" />
                            </div>
                        </div>
                    </AccordionTrigger>

                    <AccordionContent className="bg-[#121212] rounded-b-[8px] px-4 pb-4 pt-0">
                        <div className="flex flex-col gap-4">

                            {/* Time Filter */}
                            <div className="relative">
                                <select
                                    value={selectedDays}
                                    onChange={e => setSelectedDays(Number(e.target.value))}
                                    className="w-full bg-transparent border border-[#888888] rounded-[4px] px-4 py-2 text-sm font-semibold text-white appearance-none focus:outline-none cursor-pointer"
                                    style={{ paddingRight: 32 }}
                                >
                                    {DAY_OPTIONS.map(o => (
                                        <option key={o.value} value={o.value} className="bg-[#1A1B1E] text-white">{o.label}</option>
                                    ))}
                                </select>
                                <svg className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M4 6L8 10L12 6" stroke="rgba(255,255,255,0.8)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>

                            {!hasData ? (
                                <div className="flex flex-col items-center py-12 text-center bg-[#1E1E1E] rounded-[4px]">
                                    <h3 className="text-base font-bold text-white mb-1">No Data to Show</h3>
                                    <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>Submit your first mood check-in</p>
                                </div>
                            ) : (
                                <>
                                    {/* Your Vibe Today */}
                                    <div className="relative bg-[#1E1E1E] rounded-[4px] p-5 flex flex-col items-center gap-4 overflow-hidden">
                                        {/* Orange glow — different from Team Mood which uses yellow */}
                                        <div
                                            className="absolute pointer-events-none"
                                            style={{
                                                width: 200, height: 200,
                                                left: '50%', transform: 'translateX(-50%)',
                                                top: -160,
                                                background: '#F39117',
                                                filter: 'blur(100px)',
                                                borderRadius: '50%',
                                                zIndex: 0,
                                            }}
                                        />

                                        {/* Title + share */}
                                        <div className="flex items-center justify-between w-full relative z-10">
                                            <span className="font-bold text-lg text-white">Your Vibe Today</span>
                                            <button
                                                onClick={onShare}
                                                className="rounded-[4px] p-1.5 border border-white/10 hover:bg-white/5 transition-colors"
                                                style={{ background: '#121212' }}
                                            >
                                                <Share2 className="w-4 h-4 text-white/70" />
                                            </button>
                                        </div>

                                        {/* Three-card fan */}
                                        <div className="relative z-10 shrink-0" style={{ width: 173, height: 128 }}>
                                            <div
                                                className="absolute bg-[#1E1E1E] rounded-[4px] border border-white/10 flex items-center justify-center"
                                                style={{ width: 66, height: 70, left: 0, top: 19, transform: 'rotate(-16deg)' }}
                                            >
                                                <div className="w-9 h-9 border border-white/40 rounded-sm" />
                                            </div>
                                            <div
                                                className="absolute bg-[#1E1E1E] rounded-[4px] border border-white/10 flex items-center justify-center"
                                                style={{ width: 66, height: 70, right: 0, top: 19, transform: 'rotate(16deg)' }}
                                            >
                                                <div className="w-9 h-9 border border-white/40 rounded-sm" />
                                            </div>
                                            <div
                                                className="absolute bg-[#1E1E1E] rounded-[4px] border border-white/10 flex items-center justify-center"
                                                style={{ width: 98, height: 104, left: '50%', transform: 'translateX(-50%)', top: 0 }}
                                            >
                                                <div className="w-14 h-14 border border-white rounded-[4px] flex items-center justify-center p-1">
                                                    <svg viewBox="0 0 56 56" className="w-full h-full text-white" fill="none" stroke="currentColor" strokeWidth="0.7">
                                                        <circle cx="28" cy="28" r="8" />
                                                        <circle cx="28" cy="28" r="14" />
                                                        <circle cx="28" cy="28" r="20" />
                                                        <circle cx="28" cy="28" r="26" />
                                                        <line x1="28" y1="2" x2="28" y2="54" />
                                                        <line x1="2" y1="28" x2="54" y2="28" />
                                                        <line x1="8" y1="8" x2="48" y2="48" />
                                                        <line x1="48" y1="8" x2="8" y2="48" />
                                                        <line x1="28" y1="2" x2="48" y2="48" opacity="0.4" />
                                                        <line x1="28" y1="2" x2="8" y2="48" opacity="0.4" />
                                                    </svg>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Mood name + description */}
                                        <div className="flex flex-col items-center gap-1 relative z-10">
                                            <span className="font-bold text-base text-white text-center">
                                                {latestMood?.mood_name ?? "Calm"}
                                            </span>
                                            <p className="text-xs font-medium text-center max-w-[240px]" style={{ color: 'rgba(255,255,255,0.72)' }}>
                                                {getMoodDescription(latestMood?.x ?? 5, latestMood?.y ?? 5)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* My Mood Pattern — concentric rings + spike charts */}
                                    <div className="bg-[#1E1E1E] rounded-[4px] p-5 flex flex-col gap-5">
                                        <span className="font-bold text-lg text-white">My Mood Pattern</span>

                                        {/* Legend */}
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-4 h-[5px] rounded-sm" style={{ background: '#FFD23F' }} />
                                                <span className="text-[10px]" style={{ color: '#888888' }}>Pleasantness Distribution</span>
                                            </div>
                                            <div className="flex items-center gap-1.5">
                                                <div className="w-4 h-[5px] rounded-sm" style={{ background: '#FF3366' }} />
                                                <span className="text-[10px]" style={{ color: '#888888' }}>Energy Distribution</span>
                                            </div>
                                        </div>

                                        {/* Concentric rings */}
                                        <div className="flex items-center justify-center py-4 relative">
                                            {/* Y-axis labels */}
                                            <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-between items-end py-2 pr-1">
                                                <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.4)' }}>10</span>
                                                <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.4)' }}>5</span>
                                                <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.4)' }}>1</span>
                                            </div>

                                            {/* Outer ring (Pleasantness) */}
                                            <div className="relative flex items-center justify-center" style={{ width: 235, height: 235 }}>
                                                {/* Outer yellow ring */}
                                                <div
                                                    className="absolute rounded-full"
                                                    style={{ width: 235, height: 235, background: '#FFD23F' }}
                                                />
                                                {/* Carve out center of outer */}
                                                <div
                                                    className="absolute rounded-full"
                                                    style={{ width: 175, height: 175, background: '#1E1E1E' }}
                                                />
                                                {/* Inner pink ring */}
                                                <div
                                                    className="absolute rounded-full"
                                                    style={{ width: 175, height: 175, background: '#FF3366' }}
                                                />
                                                {/* Carve out center of inner */}
                                                <div
                                                    className="absolute rounded-full"
                                                    style={{ width: 115, height: 115, background: '#1E1E1E' }}
                                                />
                                                {/* White dot on outer yellow ring — position from avg pleasantness (0–10) */}
                                                {(() => {
                                                    const center = 117.5;
                                                    const r = 102;
                                                    const angle = Math.PI / 2 + (Math.max(0, Math.min(10, avgPleasantness)) / 10) * Math.PI;
                                                    const size = 11;
                                                    return (
                                                        <div
                                                            className="absolute rounded-full"
                                                            style={{
                                                                width: size, height: size,
                                                                background: '#FFFFFF',
                                                                left: center + r * Math.cos(angle) - size / 2,
                                                                top: center + r * Math.sin(angle) - size / 2,
                                                            }}
                                                        />
                                                    );
                                                })()}
                                                {/* White dot on inner pink ring — position from avg energy (0–10) */}
                                                {(() => {
                                                    const center = 117.5;
                                                    const r = 72;
                                                    const angle = Math.PI / 2 + (Math.max(0, Math.min(10, avgEnergy)) / 10) * Math.PI;
                                                    const size = 8;
                                                    return (
                                                        <div
                                                            className="absolute rounded-full"
                                                            style={{
                                                                width: size, height: size,
                                                                background: '#FFFFFF',
                                                                left: center + r * Math.cos(angle) - size / 2,
                                                                top: center + r * Math.sin(angle) - size / 2,
                                                            }}
                                                        />
                                                    );
                                                })()}
                                            </div>
                                        </div>

                                        {/* Avg Pleasantness */}
                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                                                    Avg. Pleasantness of the day
                                                </span>
                                                <span className="font-semibold text-2xl" style={{ color: '#FFD23F' }}>
                                                    {avgPleasantness}
                                                    <span className="text-base font-normal" style={{ color: 'rgba(255,255,255,0.3)' }}>/10</span>
                                                </span>
                                            </div>
                                            {/* Horizontal divider lines + spike chart */}
                                            <div className="relative" style={{ height: 50 }}>
                                                <div className="absolute left-0 right-0" style={{ top: 16, height: 1, background: '#383838' }} />
                                                <div className="absolute left-0 right-0" style={{ top: 32, height: 1, background: '#383838' }} />
                                                <ResponsiveContainer width="100%" height={50}>
                                                    <BarChart data={spikeData} barSize={2} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                                                        <XAxis dataKey="label" hide />
                                                        <YAxis domain={[0, 10]} hide />
                                                        <Bar dataKey="pleasantness" radius={[1, 1, 0, 0]} isAnimationActive={false}>
                                                            {spikeData.map((_, i) => (
                                                                <Cell key={i} fill="#FFD23F" />
                                                            ))}
                                                        </Bar>
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                            <div className="flex justify-between">
                                                {TIME_LABELS.map(label => (
                                                    <span key={label} className="text-[10px]" style={{ color: 'rgba(255,255,255,0.3)' }}>
                                                        {label}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Avg Energy */}
                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-col gap-0.5">
                                                <span className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                                                    Avg. Energy of the day
                                                </span>
                                                <span className="font-semibold text-2xl" style={{ color: '#FF3366' }}>
                                                    {avgEnergy}
                                                    <span className="text-base font-normal" style={{ color: 'rgba(255,255,255,0.3)' }}>/10</span>
                                                </span>
                                            </div>
                                            <div className="relative" style={{ height: 50 }}>
                                                <div className="absolute left-0 right-0" style={{ top: 16, height: 1, background: '#383838' }} />
                                                <div className="absolute left-0 right-0" style={{ top: 32, height: 1, background: '#383838' }} />
                                                <ResponsiveContainer width="100%" height={50}>
                                                    <BarChart data={spikeData} barSize={2} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                                                        <XAxis dataKey="label" hide />
                                                        <YAxis domain={[0, 10]} hide />
                                                        <Bar dataKey="energy" radius={[1, 1, 0, 0]} isAnimationActive={false}>
                                                            {spikeData.map((_, i) => (
                                                                <Cell key={i} fill="#FF3366" />
                                                            ))}
                                                        </Bar>
                                                    </BarChart>
                                                </ResponsiveContainer>
                                            </div>
                                            <div className="flex justify-between">
                                                {TIME_LABELS.map(label => (
                                                    <span key={label} className="text-[10px]" style={{ color: 'rgba(255,255,255,0.3)' }}>
                                                        {label}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Micro Reflection */}
                                    {FLAGS.reflections && (
                                    <div className="bg-[#1E1E1E] rounded-[4px] p-5 flex flex-col gap-4">
                                        <span className="font-bold text-lg text-white">Micro Reflection</span>

                                        {/* Privacy banner */}
                                        <div
                                            className="flex items-center gap-2 px-3 py-2.5 rounded-[4px]"
                                            style={{ background: 'rgba(227,200,4,0.08)', border: '1px solid rgba(227,200,4,0.15)' }}
                                        >
                                            <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: '#E3C804' }} />
                                            <span className="text-xs font-medium" style={{ color: '#E3C804' }}>
                                                Your reflections are private to you
                                            </span>
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <span className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                                                What will you like to reflect on
                                            </span>
                                            <div className="relative">
                                                <textarea
                                                    rows={4}
                                                    value={reflectionBody}
                                                    onChange={e => setReflectionBody(e.target.value)}
                                                    placeholder="Briefly Describe your feeling"
                                                    maxLength={1000}
                                                    className="w-full rounded-[4px] p-3 pb-10 text-sm text-white resize-none focus:outline-none placeholder:text-white/20"
                                                    style={{ background: 'rgba(255,255,255,0.04)', border: 'none' }}
                                                />
                                                <button
                                                    onClick={handleSaveReflection}
                                                    disabled={!reflectionBody.trim() || isSaving}
                                                    className="absolute bottom-2.5 right-2.5 p-1.5 rounded-[4px] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                                                    style={{ background: reflectionBody.trim() ? '#E3C804' : 'rgba(255,255,255,0.08)' }}
                                                >
                                                    {isSaving
                                                        ? <div className="w-3.5 h-3.5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                                                        : <Send className="w-3.5 h-3.5" style={{ color: reflectionBody.trim() ? '#000' : 'rgba(255,255,255,0.4)' }} />
                                                    }
                                                </button>
                                            </div>
                                            {savedOk && (
                                                <span className="text-xs font-medium" style={{ color: '#E3C804' }}>
                                                    Reflection saved ✓
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    )}
                                </>
                            )}
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
