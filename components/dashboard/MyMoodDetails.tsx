"use client";

import React, { useMemo } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Tooltip as RechartsTooltip, YAxis } from 'recharts';
import { Share, Lock, Sparkles } from "lucide-react";
import { MoodResponse } from "@/types/api";

interface MyMoodDetailsProps {
    latestMood: MoodResponse | null;
    history: MoodResponse[];
    workspaceId?: string;
    onShare?: () => void;
}

export function MyMoodDetails({ latestMood, history, workspaceId, onShare }: MyMoodDetailsProps) {
    const hasData = !!latestMood;

    // 1. Process History for Mood Pattern (Donut)
    // We can show distribution of High vs Low Energy/Pleasantness
    const patternData = useMemo(() => {
        if (!history || history.length === 0) return [];
        let pleasant = 0;
        let unpleasant = 0;
        let highEnergy = 0;
        let lowEnergy = 0;

        history.forEach(h => {
            if ((h.x || 0) > 5) pleasant++; else unpleasant++;
            if ((h.y || 0) > 5) highEnergy++; else lowEnergy++;
        });

        // Simplified: Just 2 segments for now, or 4 quadrants
        // Design shows a ring with potentially 2 colors (Pleasantness Distribution vs Energy Distribution)
        // Let's model it as Pleasantness (Inner) vs Energy (Outer) or just Pleasantness
        return [
            { name: 'Pleasant', value: pleasant, color: '#E3C804' },
            { name: 'Unpleasant', value: unpleasant, color: '#F04438' },
        ];
    }, [history]);

    // 2. Process History for Avg Daily Stats (Line Charts)
    const lineData = useMemo(() => {
        return history.slice(0, 7).reverse().map((h, i) => ({
            index: i,
            pleasantness: h.x || 0,
            energy: h.y || 0,
            time: new Date(h.created_at!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
    }, [history]);

    const avgPleasantness = useMemo(() => {
        if (!history.length) return 0;
        return (history.reduce((acc, h) => acc + (h.x || 0), 0) / history.length).toFixed(1);
    }, [history]);

    const avgEnergy = useMemo(() => {
        if (!history.length) return 0;
        return (history.reduce((acc, h) => acc + (h.y || 0), 0) / history.length).toFixed(1);
    }, [history]);


    return (
        <div className="w-full bg-transparent overflow-hidden mb-20">
            <Accordion type="single" collapsible defaultValue="">
                <AccordionItem value="item-1" className="border-none">
                    <AccordionTrigger className="px-6 py-4 hover:no-underline group bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-sm data-[state=open]:rounded-b-none transition-all">
                        <div className="flex items-center justify-between w-full pr-2">
                            <div className="flex items-center gap-3">
                                <span className="font-bold text-sm uppercase tracking-widest text-white/90">My Mood</span>
                            </div>
                            <div className="flex items-center gap-2">
                                {/* Closed State Preview */}
                                <div className="hidden group-data-[state=closed]:flex items-center gap-2 mr-2">
                                    <span className="text-xs text-white/60">Current:</span>
                                    <span className="text-xs font-bold text-[#E3C804]">{latestMood?.mood_name || "--"}</span>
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
                                    <p className="text-xs text-white/40">Awaiting your mood submission</p>
                                </div>
                            ) : (
                                <>


                                    {/* 1. My Vibe Today */}
                                    <div className="relative overflow-hidden rounded-2xl bg-white/10 border border-white/20 shadow-sm p-6">
                                        <div className="absolute top-0 left-0 w-full h-[60px] bg-gradient-to-b from-[#E3C804]/20 to-transparent pointer-events-none" />

                                        <div className="absolute top-3 right-3">
                                            <div
                                                className="p-2 rounded-full bg-black/40 cursor-pointer hover:bg-black/60 transition-colors"
                                                onClick={onShare}
                                            >
                                                <Share className="w-4 h-4 text-white/70" />
                                            </div>
                                        </div>

                                        <div className="flex flex-col items-center text-center mt-2 relative z-10">
                                            {/* Abstract Flower Icon Placeholder */}
                                            <div className="w-20 h-20 mb-3 opacity-90 relative">
                                                {/* Simple CSS Geometric shape to mimic flower */}
                                                <div className="absolute inset-0 flex items-center justify-center">
                                                    <Sparkles className="w-10 h-10 text-[#E3C804] animate-pulse" />
                                                </div>
                                                <div className="absolute inset-0 border border-white/10 rounded-full animate-[spin_10s_linear_infinite]" />
                                                <div className="absolute inset-2 border border-white/5 rounded-full animate-[spin_15s_linear_infinite_reverse]" />
                                            </div>

                                            <h3 className="text-xl font-bold text-white mb-1">{latestMood?.mood_name || "Calm"}</h3>
                                            <p className="text-xs text-white/50 max-w-[220px]">
                                                Your inner world feels open today. You're moving with ease and gentle clarity.
                                            </p>
                                        </div>
                                    </div>

                                    {/* 2. My Mood Pattern */}
                                    <div className="bg-white/10 rounded-2xl p-5 border border-white/20 shadow-sm">
                                        <div className="flex items-center justify-between mb-6">
                                            <span className="text-lg font-bold text-white">My Mood Pattern</span>
                                            <div className="flex items-center gap-4 text-[10px]">
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-2 h-2 rounded-full bg-[#E3C804]" />
                                                    <span className="text-white/50">Pleasantness</span>
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <div className="w-2 h-2 rounded-full bg-[#F04438]" />
                                                    <span className="text-white/50">Energy</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex justify-center mb-8 relative">
                                            <div className="w-[180px] h-[180px] min-w-[180px]">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <PieChart>
                                                        <Pie
                                                            data={patternData}
                                                            innerRadius={60}
                                                            outerRadius={80}
                                                            paddingAngle={0}
                                                            dataKey="value"
                                                            stroke="none"
                                                            startAngle={90}
                                                            endAngle={-270}
                                                        >
                                                            {patternData.map((entry, index) => (
                                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                                            ))}
                                                        </Pie>
                                                    </PieChart>
                                                </ResponsiveContainer>
                                                {/* Center Text */}
                                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                                    <span className="text-4xl font-bold text-white tracking-tighter">{history.length}</span>
                                                    <span className="text--[10px] text-white/40 uppercase tracking-widest mt-1">Check-ins</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Avg Stats - Line Charts */}
                                        <div className="space-y-8">
                                            {/* Pleasantness */}
                                            <div>
                                                <div className="text-[11px] text-white/50 mb-2 font-medium">Avg. Pleasantness of the day</div>
                                                <div className="text-3xl font-bold text-[#E3C804] mb-3">{avgPleasantness}<span className="text-lg text-white/20 ml-1">/10</span></div>
                                                <div className="h-[50px] w-full relative min-w-0">
                                                    {/* Grid Lines */}
                                                    <div className="absolute inset-x-0 bottom-0 h-px bg-white/5" />
                                                    <div className="absolute inset-x-0 top-0 h-px bg-white/5" />

                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <LineChart data={lineData}>
                                                            <Line
                                                                type="basis"
                                                                dataKey="pleasantness"
                                                                stroke="#E3C804"
                                                                strokeWidth={3}
                                                                dot={false}
                                                                isAnimationActive={true}
                                                            />
                                                            <YAxis domain={[0, 10]} hide />
                                                        </LineChart>
                                                    </ResponsiveContainer>
                                                </div>
                                            </div>

                                            {/* Energy */}
                                            <div>
                                                <div className="text-[11px] text-white/50 mb-2 font-medium">Avg. Energy of the day</div>
                                                <div className="text-3xl font-bold text-[#F04438] mb-3">{avgEnergy}<span className="text-lg text-white/20 ml-1">/10</span></div>
                                                <div className="h-[50px] w-full relative min-w-0">
                                                    {/* Grid Lines */}
                                                    <div className="absolute inset-x-0 bottom-0 h-px bg-white/5" />
                                                    <div className="absolute inset-x-0 top-0 h-px bg-white/5" />

                                                    <ResponsiveContainer width="100%" height="100%">
                                                        <LineChart data={lineData}>
                                                            <Line
                                                                type="basis"
                                                                dataKey="energy"
                                                                stroke="#F04438"
                                                                strokeWidth={3}
                                                                dot={false}
                                                                isAnimationActive={true}
                                                            />
                                                            <YAxis domain={[0, 10]} hide />
                                                        </LineChart>
                                                    </ResponsiveContainer>
                                                </div>
                                                <div className="flex justify-between text-[10px] text-white/30 mt-2 font-medium">
                                                    <span>6:00am</span>
                                                    <span>12:00pm</span>
                                                    <span>6:00pm</span>
                                                    <span>12:00am</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* 3. Micro Reflection */}
                                    <div className="bg-white/10 rounded-2xl p-6 border border-white/20 shadow-sm">
                                        <div className="flex items-center justify-between mb-5">
                                            <h4 className="font-bold text-white text-base">Micro Reflection</h4>
                                        </div>

                                        <div className="bg-[#E3C804]/5 rounded-xl p-3 flex items-center gap-3 mb-5 border border-[#E3C804]/10">
                                            <Lock className="w-3.5 h-3.5 text-[#E3C804]" />
                                            <span className="text-xs text-[#E3C804]/90 font-medium">Your reflections are private to you</span>
                                        </div>

                                        <div className="space-y-3">
                                            <label className="text-xs text-white/50 font-medium ml-1">What would you like to reflect on?</label>
                                            <textarea
                                                className="w-full bg-white/10 border border-white/20 rounded-2xl p-4 text-sm text-white focus:outline-none focus:ring-1 focus:ring-[#E3C804]/50 min-h-[120px] resize-none placeholder:text-white/40 transition-all"
                                                placeholder="Briefly describe your feeling..."
                                            />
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
