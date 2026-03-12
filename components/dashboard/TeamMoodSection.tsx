"use client";

import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { MoodAnalysis } from "@/types/api";

interface TeamMoodSectionProps {
    data: MoodAnalysis | null;
    totalMembers: number;
}

export function TeamMoodSection({ data, totalMembers }: TeamMoodSectionProps) {
    // If no data or member_moods is empty, show empty state or defaults
    const hasData = data && data.total_entries && data.total_entries > 0;

    // Derived Stats
    const participationCount = data?.member_moods?.length || 0;
    const participationPercentage = totalMembers > 0 ? Math.round((participationCount / totalMembers) * 100) : 0;

    return (
        <div className="w-full bg-transparent overflow-hidden">
            <Accordion type="single" collapsible defaultValue="item-1">
                <AccordionItem value="item-1" className="border-none">
                    <AccordionTrigger className="px-6 py-4 hover:no-underline group bg-black rounded-2xl border border-white/5 data-[state=open]:rounded-b-none transition-all">
                        <div className="flex items-center justify-between w-full pr-2">
                            <span className="font-bold text-sm uppercase tracking-widest text-white/90">Team Mood</span>
                            {!hasData && <span className="text-[10px] text-white/20 font-normal uppercase tracking-tighter">No data</span>}
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-6 pt-6 bg-black/40 rounded-b-2xl border-x border-b border-white/5">
                        {/* Header Stats */}
                        <div className="grid grid-cols-2 gap-4 mb-6">
                            {/* Weekly Vibe Card */}
                            <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5">
                                <div className="text-[10px] text-foreground/50 uppercase tracking-wider font-bold mb-2">Weekly Vibe</div>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-[#E3C804]/20 flex items-center justify-center text-[#E3C804]">
                                        <TrendingUp className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="font-bold text-base text-white truncate max-w-[100px]">
                                            {hasData ? data.mood_name : "--"}
                                        </div>
                                    </div>
                                </div>
                                {hasData && (
                                    <div className="space-y-4 mt-4">
                                        <div className="flex justify-between items-center text-sm">
                                            <span className="text-white/60">Pleasantness</span>
                                            <span className="font-bold text-[#E3C804]">{data.average_y?.toFixed(1) || "0.0"}</span>
                                        </div>
                                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-[#E3C804] rounded-full transition-all duration-1000"
                                                style={{ width: `${(data.average_y || 0) * 10}%` }}
                                            />
                                        </div>

                                        <div className="flex justify-between items-center text-sm pt-2">
                                            <span className="text-white/60">Energy</span>
                                            <span className="font-bold text-[#F04438]">{data.average_x?.toFixed(1) || "0.0"}</span>
                                        </div>
                                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-[#F04438] rounded-full transition-all duration-1000"
                                                style={{ width: `${(data.average_x || 0) * 10}%` }}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Participation Card */}
                            <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5 relative overflow-hidden">
                                <div className="absolute right-0 top-0 p-2 opacity-10">
                                    <TrendingUp className="w-12 h-12" />
                                </div>
                                <div className="text-[10px] text-foreground/50 uppercase tracking-wider font-bold mb-1">Participation</div>
                                <div className="flex items-end gap-1">
                                    <span className="font-bold text-2xl text-white">{participationCount}</span>
                                    <span className="text-foreground/40 text-sm mb-1">/{totalMembers}</span>
                                </div>
                                <div className="w-full bg-white/5 h-1 mt-2 rounded-full overflow-hidden">
                                    <div
                                        className="bg-[#E3C804] h-full rounded-full"
                                        style={{ width: `${participationPercentage}%` }}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Member List Preview (Instead of Chart for now) */}
                        {hasData && data.member_moods && (
                            <div className="mt-4">
                                <div className="text-xs text-foreground/40 mb-2 font-bold uppercase tracking-wider">Contributors</div>
                                <div className="flex flex-wrap gap-2">
                                    {data.member_moods.slice(0, 5).map((member, i) => (
                                        <div key={i} className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs flex items-center gap-2">
                                            <span>{member.user_name}</span>
                                            <span className="w-2 h-2 rounded-full" style={{
                                                backgroundColor: member.average_y! > 5 ? '#E3C804' : '#F04438'
                                            }} />
                                            <div className="text-sm font-bold text-white mb-1">
                                                Pleasantness: {member.average_y?.toFixed(1)} | Energy: {member.average_x?.toFixed(1)}
                                            </div>
                                        </div>
                                    ))}
                                    {data.member_moods.length > 5 && (
                                        <span className="text-xs text-foreground/40 py-1">+{data.member_moods.length - 5} more</span>
                                    )}
                                </div>
                            </div>
                        )}
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
