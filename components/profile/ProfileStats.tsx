import React from "react";

interface ProfileStatsProps {
    checkInCount: number;
    sharedCount?: number;
    consumedCount?: number;
}

export function ProfileStats({ checkInCount, sharedCount = 0, consumedCount = 0 }: ProfileStatsProps) {
    return (
        <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-[#25262B] p-4 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold text-white mb-1">{checkInCount}</span>
                <span className="text-xs text-white/50 leading-tight">Mood<br />Check-ins</span>
            </div>
            <div className="bg-[#25262B] p-4 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold text-white mb-1">{sharedCount}</span>
                <span className="text-xs text-white/50 leading-tight">Shared<br />Resources</span>
            </div>
            <div className="bg-[#25262B] p-4 rounded-2xl border border-white/5 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold text-white mb-1">{consumedCount}</span>
                <span className="text-xs text-white/50 leading-tight">Consumed<br />Resources</span>
            </div>
        </div>
    );
}
