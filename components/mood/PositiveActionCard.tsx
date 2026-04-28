"use client";

import React from "react";
import { Button } from "@/components/ui/button";

interface PositiveActionCardProps {
    onShareClick: () => void;
}

export function PositiveActionCard({ onShareClick }: PositiveActionCardProps) {
    return (
        <div className="w-full bg-white/10 backdrop-blur-xl border border-white/20 p-6 rounded-3xl shadow-lg z-30 relative">
            <h3 className="text-white font-bold text-lg mb-2">You can share your excitement!</h3>
            <p className="text-sm text-white/80 mb-6">
                A few teammates might need a little lift —<br />
                could you help them feel more at ease?
            </p>
            <Button
                onClick={onShareClick}
                className="w-full rounded-2xl py-6 text-sm font-bold bg-[#E3C804] text-black hover:bg-[#E3C804]/90 shadow-lg shadow-[#E3C804]/20 transition-all active:scale-[0.98]"
            >
                Share Resources
            </Button>
        </div>
    );
}
