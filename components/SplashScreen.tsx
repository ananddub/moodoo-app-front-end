"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export function SplashScreen() {
    const [isVisible, setIsVisible] = useState(true);
    const [opacity, setOpacity] = useState(100);

    useEffect(() => {
        // Start fade out after 2 seconds
        const timer = setTimeout(() => {
            setOpacity(0);
        }, 2000);

        // Remove from DOM after fade out completes (e.g., 500ms duration)
        const removeTimer = setTimeout(() => {
            setIsVisible(false);
        }, 2500);

        return () => {
            clearTimeout(timer);
            clearTimeout(removeTimer);
        };
    }, []);

    if (!isVisible) return null;

    return (
        <div
            className={cn(
                "fixed inset-0 z-[100] bg-[#121214] flex items-center justify-center transition-opacity duration-500 ease-in-out",
                opacity === 0 ? "opacity-0 pointer-events-none" : "opacity-100"
            )}
        >
            <div className="flex flex-col items-center animate-in zoom-in-50 duration-700">
                {/* Logo or Text */}
                <h1 className="text-4xl font-bold text-white tracking-tighter">moo.doo</h1>
            </div>
        </div>
    );
}
