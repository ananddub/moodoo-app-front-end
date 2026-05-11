"use client";

import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { TrendingUp, Users } from "lucide-react";
import { MoodAnalysis } from "@/types/api";

interface TeamMoodSectionProps {
    data: MoodAnalysis | null;
    totalMembers: number;
}

export function TeamMoodSection({ data, totalMembers }: TeamMoodSectionProps) {
    const hasData = data && data.total_entries && data.total_entries > 0;

    const participationCount = Math.min(data?.total_entries ?? 0, totalMembers);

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
                        {/* Participants Card */}
                        <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5 mb-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-[#E3C804]/20 flex items-center justify-center text-[#E3C804]">
                                        <Users className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <div className="text-[10px] text-foreground/50 uppercase tracking-wider font-bold">Participants</div>
                                        <div className="flex items-baseline gap-1">
                                            <span className="font-bold text-2xl text-white">{participationCount}</span>
                                            <span className="text-white/40 text-sm">/ {totalMembers}</span>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>



                        {/* Top Tags */}
                        {hasData && data.top_tags && data.top_tags.length > 0 && (
                            <div className="mt-4">
                                <div className="text-xs text-foreground/40 mb-2 font-bold uppercase tracking-wider">Team Feeling</div>
                                <div className="flex flex-wrap gap-2">
                                    {data.top_tags.map((tag, i) => (
                                        <span key={i} className="px-3 py-1 rounded-full bg-white/5 border border-white/5 text-xs text-white/80">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
