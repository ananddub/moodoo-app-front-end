"use client";

import React from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ResponsiveContainer, XAxis, YAxis, Tooltip, ScatterChart, Scatter, ZAxis, Cell } from 'recharts';
import { TrendingUp, Users, Activity, Share } from "lucide-react";
import { cn } from "@/lib/utils";
import { MoodAnalysis } from "@/types/api";
import { getMoodColor } from "@/lib/mood-constants";

interface TeamMoodDetailsProps {
    data: MoodAnalysis | null;
    totalMembers: number;
}

export function TeamMoodDetails({ data, totalMembers }: TeamMoodDetailsProps) {
    const hasData = data && data.total_entries && data.total_entries > 0;

    // Derived Stats
    const participationCount = data?.member_moods?.length || 0;
    const participationPercentage = totalMembers > 0 ? Math.round((participationCount / totalMembers) * 100) : 0;

    // Prepare Data for Vote Pattern (Scatter Plot of Members)
    // We'll plot members based on their avg x/y
    const scatterData = data?.member_moods?.map(m => ({
        x: m.average_x || 0,
        y: m.average_y || 0,
        z: 1, // Size
        name: m.user_name || "Member",
        mood: m.mood_name || "Unknown"
    })) || [];

    return (
        <div className="w-full bg-transparent overflow-hidden mb-4">
            <Accordion type="single" collapsible defaultValue="">
                <AccordionItem value="item-1" className="border-none">
                    <AccordionTrigger className="px-6 py-4 hover:no-underline group bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-sm data-[state=open]:rounded-b-none transition-all">
                        <div className="flex items-center justify-between w-full pr-2">
                            <div className="flex items-center gap-3">
                                <span className="font-bold text-sm uppercase tracking-widest text-white/90">Team Mood</span>
                            </div>
                            <div className="flex items-center gap-2">
                                {/* Minified Vibe Preview in Closed State */}
                                <div className="hidden group-data-[state=closed]:flex items-center gap-2 mr-2">
                                    <span className="text-xs text-white/60">Today's Vibe:</span>
                                    <span className="text-xs font-bold text-[#E3C804]">{data?.mood_name || "--"}</span>
                                </div>
                            </div>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-5 pb-6 pt-6 bg-white/5 backdrop-blur-md rounded-b-2xl border-x border-b border-white/20">
                        <div className="space-y-4">

                            {/* Time Filter */}
                            <div className="mb-2">
                                <select className="bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-sm text-white/90 font-medium w-full focus:outline-none focus:border-white/40">
                                    <option className="text-black">Last 7 Days</option>
                                    <option className="text-black">Last 30 Days</option>
                                    <option className="text-black">All Time</option>
                                </select>
                            </div>

                            {!hasData ? (
                                <div className="flex flex-col items-center py-12 text-center">
                                    <div className="w-20 h-20 mb-4 opacity-30">
                                        <svg viewBox="0 0 100 100" className="w-full h-full text-white/40">
                                            <path d="M50 15 C55 35, 75 45, 50 85 C25 45, 45 35, 50 15Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
                                            <path d="M50 15 C45 35, 25 45, 50 85 C75 45, 55 35, 50 15Z" fill="none" stroke="currentColor" strokeWidth="1.5" transform="rotate(120 50 50)" />
                                            <path d="M50 15 C55 35, 75 45, 50 85 C25 45, 45 35, 50 15Z" fill="none" stroke="currentColor" strokeWidth="1.5" transform="rotate(240 50 50)" />
                                        </svg>
                                    </div>
                                    <h3 className="text-base font-bold text-white mb-1">No Data to Show</h3>
                                    <p className="text-xs text-white/40">Awaiting mood submission from the team</p>
                                </div>
                            ) : (
                                <>

                                    {/* 1. Today's Vibe Card */}
                                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#E3C804]/20 to-white/10 border border-white/20 shadow-sm p-6">
                                        <div className="absolute top-2 right-2">
                                            <div className="p-2 rounded-full bg-black/20 hover:bg-black/40 cursor-pointer transition-colors">
                                                <Share className="w-4 h-4 text-white/70" />
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-center text-center mt-2">
                                            <div className="w-16 h-16 rounded-2xl bg-[#E3C804]/20 border border-[#E3C804]/30 flex items-center justify-center mb-3">
                                                <Activity className="w-8 h-8 text-[#E3C804]" />
                                            </div>
                                            <h3 className="text-xl font-bold text-white mb-1">{data?.mood_name || "No Vibe Yet"}</h3>
                                            <p className="text-xs text-white/60 max-w-[200px]">
                                                Your team is finding their rhythm. A quiet steady energy flows through the organization.
                                            </p>
                                        </div>
                                    </div>

                                    {/* 2. Team Participation */}
                                    <div className="bg-white/10 rounded-2xl p-5 border border-white/20 shadow-sm">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-[10px] text-white/50 uppercase tracking-widest font-bold">Team Participation</span>
                                            <div className="px-2 py-0.5 rounded-full bg-[#10B981]/10 border border-[#10B981]/20 flex items-center gap-1">
                                                <TrendingUp className="w-3 h-3 text-[#10B981]" />
                                                <span className="text-[10px] font-bold text-[#10B981]">{participationPercentage}%</span>
                                            </div>
                                        </div>
                                        <div className="flex items-end gap-1 mb-3">
                                            <span className="text-3xl font-bold text-white">{participationCount}</span>
                                            <span className="text-lg text-white/40 mb-1">/{totalMembers}</span>
                                        </div>

                                        {/* Segmented Progress Bar */}
                                        <div className="flex gap-1 h-1.5 w-full">
                                            {Array.from({ length: 5 }).map((_, i) => {
                                                // 5 segments, each represents 20%
                                                const segmentThreshold = (i + 1) * 20;
                                                const isFilled = participationPercentage >= segmentThreshold || (participationPercentage > (i * 20));

                                                // Calculate partial fill if needed, for now simplistic fully filled segments logic
                                                // Actually let's make it a single bar for smoothness or detailed segments
                                                // Layout shows solid bar with color gradient potentially
                                                return (
                                                    <div key={i} className="flex-1 bg-white/10 rounded-full overflow-hidden">
                                                        <div
                                                            className={cn("h-full transition-all duration-500",
                                                                participationPercentage > i * 20 ? (
                                                                    participationPercentage < 50 ? "bg-[#E3C804]" : "bg-[#10B981]"
                                                                ) : "bg-transparent"
                                                            )}
                                                            style={{ width: participationPercentage > (i + 1) * 20 ? '100%' : `${Math.max(0, participationPercentage - (i * 20)) * 5}%` }}
                                                        />
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>

                                    {/* 3. Vote Pattern (Scatter) */}
                                    <div className="bg-white/10 rounded-2xl p-5 border border-white/20 shadow-sm">
                                        <div className="flex items-center gap-2 mb-4">
                                            <div className="w-1 h-3 bg-[#E3C804] rounded-full" />
                                            <span className="text-[10px] text-white/50 uppercase tracking-widest font-bold">Vote Pattern</span>
                                        </div>

                                        <div className="h-[150px] w-full relative">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <ScatterChart margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                                                    <XAxis type="number" dataKey="x" domain={[0, 10]} hide />
                                                    <YAxis type="number" dataKey="y" domain={[0, 10]} hide />
                                                    <ZAxis type="number" dataKey="z" range={[50, 200]} />
                                                    <Tooltip
                                                        cursor={{ strokeDasharray: '3 3' }}
                                                        content={({ active, payload }) => {
                                                            if (active && payload && payload.length) {
                                                                const data = payload[0].payload;
                                                                return (
                                                                    <div className="bg-white/90 backdrop-blur-md border border-white/20 p-2 rounded-lg text-xs shadow-md">
                                                                        <p className="font-bold text-gray-800">{data.name}</p>
                                                                        <p className="text-gray-600">{data.mood}</p>
                                                                    </div>
                                                                );
                                                            }
                                                            return null;
                                                        }}
                                                    />
                                                    <Scatter data={scatterData} fill="#E3C804">
                                                        {scatterData.map((entry, index) => (
                                                            <Cell
                                                                key={`cell-${index}`}
                                                                fill={getMoodColor(entry.x, entry.y)}
                                                                fillOpacity={0.8}
                                                                stroke="white"
                                                                strokeWidth={1}
                                                            />
                                                        ))}
                                                    </Scatter>
                                                </ScatterChart>
                                            </ResponsiveContainer>

                                            {/* Background Grid (Optional for visual fidelity) */}
                                            <div className="absolute inset-0 pointer-events-none opacity-10">
                                                <div className="w-full h-full grid grid-cols-4 grid-rows-2">
                                                    <div className="border-[0.5px] border-white/20"></div>
                                                    <div className="border-[0.5px] border-white/20"></div>
                                                    <div className="border-[0.5px] border-white/20"></div>
                                                    <div className="border-[0.5px] border-white/20"></div>
                                                    <div className="border-[0.5px] border-white/20"></div>
                                                    <div className="border-[0.5px] border-white/20"></div>
                                                    <div className="border-[0.5px] border-white/20"></div>
                                                    <div className="border-[0.5px] border-white/20"></div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-2 flex items-center gap-2 text-[10px] text-white/40">
                                            <Activity className="w-3 h-3" />
                                            <span>Vote Pattern builds with more check-ins</span>
                                        </div>
                                    </div>

                                </>
                            )}

                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
