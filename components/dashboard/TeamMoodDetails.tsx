"use client";

import React, { useMemo, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import { TrendingUp, Share2, Info } from "lucide-react";
import { MoodAnalysis } from "@/types/api";
import { getTeamMoodDescription } from "@/lib/mood-constants";

interface TeamMoodDetailsProps {
    data: MoodAnalysis | null;
    totalMembers: number;
    onTimeRangeChange?: (days: number) => void;
}

const DAY_OPTIONS: { label: string; value: number }[] = [
    { label: 'Last 7 Days', value: 7 },
    { label: 'Last 30 Days', value: 30 },
    { label: 'All Time', value: 0 },
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const;

function getTodayIndex() {
    const day = new Date().getDay(); // 0=Sun, 1=Mon ... 5=Fri, 6=Sat
    const map: Record<number, number> = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4 };
    return map[day] ?? 2;
}

function getBarColor(count: number, maxCount: number): string {
    if (count === 0) return '#4B4B4B';
    const ratio = count / maxCount;
    if (ratio >= 0.66) return '#E3C700';
    if (ratio >= 0.33) return '#BAA300';
    return '#796B08';
}

export function TeamMoodDetails({ data, totalMembers, onTimeRangeChange }: TeamMoodDetailsProps) {
    const [selectedDays, setSelectedDays] = useState(7);

    const handleDaysChange = (days: number) => {
        setSelectedDays(days);
        onTimeRangeChange?.(days);
    };
    const hasData = !!(data && data.total_entries && data.total_entries > 0);
    const participationCount = Math.min(data?.total_entries ?? 0, totalMembers);
    const participationPercentage = totalMembers > 0
        ? Math.round((participationCount / totalMembers) * 100)
        : 0;
    const todayIndex = getTodayIndex();

    const dayEntryCounts = useMemo(() => {
        const map: Record<string, number> = {};
        data?.daily_breakdown?.forEach(entry => {
            map[entry.day] = entry.entry_count ?? 0;
        });
        return DAYS.map(day => map[day] ?? 0);
    }, [data]);
    const maxDayCount = Math.max(...dayEntryCounts, 1);

    const chartData = useMemo(() => {
        if (data?.daily_breakdown?.length) {
            return data.daily_breakdown.map(entry => ({
                day: entry.day,
                pleasantness: entry.average_y ?? null,
                energy: entry.average_x ?? null,
            }));
        }
        return DAYS.map(day => ({ day, pleasantness: hasData ? null : 0, energy: hasData ? null : 0 }));
    }, [data, hasData]);

    return (
        <div className="w-full">
            <Accordion type="single" collapsible defaultValue="team-mood">
                <AccordionItem value="team-mood" className="border-none">

                    {/* Header */}
                    <AccordionTrigger className="px-4 py-4 hover:no-underline bg-[#121212] rounded-[8px] data-[state=open]:rounded-b-none transition-all [&>svg]:hidden">
                        <div className="flex items-center justify-between w-full">
                            <span className="font-bold text-sm text-white tracking-tight">Team Mood</span>
                            {/* Minus when open, plus when closed via CSS peer trick isn't available here so we use the chevron-hidden approach */}
                            <div className="flex items-center justify-center w-6 h-6">
                                <div className="w-3.5 h-0.5 bg-white/80 rounded-full group-data-[state=closed]:hidden" />
                                <span className="hidden group-data-[state=closed]:block text-white/80 text-lg leading-none">+</span>
                            </div>
                        </div>
                    </AccordionTrigger>

                    <AccordionContent className="bg-[#121212] rounded-b-[8px] px-4 pb-4 pt-0">
                        <div className="flex flex-col gap-4">

                            {/* Time Filter */}
                            <div className="relative">
                                <select
                                    value={selectedDays}
                                    onChange={e => handleDaysChange(Number(e.target.value))}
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

                            {/* Today's Vibe Card */}
                            <div className="relative bg-[#1E1E1E] rounded-[4px] p-5 flex flex-col items-center gap-4 overflow-hidden">
                                {/* Yellow glow blob */}
                                <div
                                    className="absolute pointer-events-none"
                                    style={{
                                        width: 200, height: 200,
                                        left: '50%', transform: 'translateX(-50%)',
                                        top: -160,
                                        background: '#E3C700',
                                        filter: 'blur(100px)',
                                        borderRadius: '50%',
                                        zIndex: 0,
                                    }}
                                />

                                {/* Title + share btn */}
                                <div className="flex items-center justify-between w-full relative z-10">
                                    <span className="font-bold text-lg text-white">Today's Vibe</span>
                                    <button
                                        onClick={async () => {
                                            const summary = data?.mood_name
                                                ? `Team mood today: ${data.mood_name} (${(data.average_x ?? 0).toFixed(1)} pleasantness, ${(data.average_y ?? 0).toFixed(1)} energy)`
                                                : "Team mood — checking in with our team on Moodoo";
                                            try {
                                                if (navigator.share) {
                                                    await navigator.share({ title: "Team Vibe", text: summary });
                                                } else {
                                                    await navigator.clipboard.writeText(summary);
                                                }
                                            } catch {
                                                // user dismissed or copy failed — silent
                                            }
                                        }}
                                        className="bg-[#1E1E1E] rounded-[4px] p-1.5 border border-white/10 hover:bg-white/5 transition-colors"
                                    >
                                        <Share2 className="w-4 h-4 text-white/70" />
                                    </button>
                                </div>

                                {/* Three-card fan */}
                                <div className="relative z-10 shrink-0" style={{ width: 173, height: 128 }}>
                                    {/* Left card */}
                                    <div
                                        className="absolute bg-[#1E1E1E] rounded-[4px] border border-white/10 flex items-center justify-center"
                                        style={{ width: 66, height: 70, left: 0, top: 19, transform: 'rotate(-16deg)' }}
                                    >
                                        <div className="w-9 h-9 border border-white/40 rounded-sm" />
                                    </div>
                                    {/* Right card */}
                                    <div
                                        className="absolute bg-[#1E1E1E] rounded-[4px] border border-white/10 flex items-center justify-center"
                                        style={{ width: 66, height: 70, right: 0, top: 19, transform: 'rotate(16deg)' }}
                                    >
                                        <div className="w-9 h-9 border border-white/40 rounded-sm" />
                                    </div>
                                    {/* Center card */}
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
                                        {hasData ? (data?.mood_name ?? "No Vibe Yet") : "No Vibe Yet"}
                                    </span>
                                    <p className="text-xs font-medium text-center max-w-[240px]" style={{ color: 'rgba(255,255,255,0.72)' }}>
                                        {hasData && data
                                            ? getTeamMoodDescription(data.average_x ?? 5, data.average_y ?? 5)
                                            : "No mood data yet — awaiting team check-ins."}
                                    </p>
                                </div>
                            </div>

                            {/* Team Participation Card */}
                            <div className="bg-[#1E1E1E] rounded-[4px] p-5 flex flex-col gap-4">
                                <span className="text-sm font-bold" style={{ color: 'rgba(255,255,255,0.7)' }}>
                                    Team Participation
                                </span>

                                {/* Big count + badge */}
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold text-white" style={{ fontSize: 40, lineHeight: 1 }}>
                                        {participationCount}/{totalMembers}
                                    </span>
                                    {participationPercentage > 0 && (
                                        <div
                                            className="flex items-center gap-1 px-2 py-0.5"
                                            style={{ background: '#CEF6E5', borderRadius: 80 }}
                                        >
                                            <TrendingUp className="w-3.5 h-3.5" style={{ color: '#06603A' }} />
                                            <span className="text-[10px] font-bold" style={{ color: '#06603A' }}>
                                                {participationPercentage}%
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Progress bar + day labels — per-day participation from daily_breakdown */}
                                <div className="flex flex-col gap-1.5">
                                    <div className="flex w-full rounded-[4px] overflow-hidden gap-0.5" style={{ height: 12 }}>
                                        {DAYS.map((day, i) => (
                                            <div
                                                key={day}
                                                className="flex-1"
                                                style={{ background: getBarColor(dayEntryCounts[i], maxDayCount) }}
                                                title={`${day}: ${dayEntryCounts[i]} check-in${dayEntryCounts[i] === 1 ? '' : 's'}`}
                                            />
                                        ))}
                                    </div>
                                    <div className="flex w-full justify-between">
                                        {DAYS.map((day, i) => (
                                            <span
                                                key={day}
                                                className="text-[10px]"
                                                style={{
                                                    color: i === todayIndex ? '#FFFFFF'
                                                        : i > todayIndex ? '#4B4B4B'
                                                        : 'rgba(255,255,255,0.7)',
                                                    fontWeight: i === todayIndex ? 700 : 400,
                                                }}
                                            >
                                                {day}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* Info row */}
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                                        style={{ background: '#5E421F' }}
                                    >
                                        <Info className="w-3.5 h-3.5" style={{ color: '#E0DBC0' }} />
                                    </div>
                                    {data?.top_tags && data.top_tags.length > 0 ? (
                                        <span className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                                            Team is feeling: <span className="text-white font-medium">{data.top_tags.join(' · ')}</span>
                                        </span>
                                    ) : (
                                        <span className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                                            Your Team's energy feels bright and calm today
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Vote Pattern Card */}
                            <div className="bg-[#1E1E1E] rounded-[4px] p-5 flex flex-col gap-4">
                                <span className="font-bold text-lg text-white">Vote Pattern</span>

                                {/* Legend */}
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-4 h-[5px] rounded-sm" style={{ background: '#96860D' }} />
                                        <span className="text-[10px]" style={{ color: '#888888' }}>Pleasantness</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <div className="w-4 h-[5px] rounded-sm" style={{ background: '#905D1D' }} />
                                        <span className="text-[10px]" style={{ color: '#888888' }}>Energy</span>
                                    </div>
                                </div>

                                {/* Chart */}
                                <div className="rounded-[2px] overflow-hidden" style={{ background: '#232323' }}>
                                    <ResponsiveContainer width="100%" height={132}>
                                        <AreaChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
                                            <defs>
                                                <linearGradient id="tmd-grad-pleasant" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#E3C700" stopOpacity={0} />
                                                    <stop offset="100%" stopColor="#E3C700" stopOpacity={0.9} />
                                                </linearGradient>
                                                <linearGradient id="tmd-grad-energy" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#F39117" stopOpacity={0.8} />
                                                    <stop offset="100%" stopColor="#232323" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <XAxis
                                                dataKey="day"
                                                axisLine={false}
                                                tickLine={false}
                                                tick={(props) => {
                                                    const { x, y, payload, index } = props as any;
                                                    const isToday = index === todayIndex;
                                                    return (
                                                        <text
                                                            x={x} y={y + 10}
                                                            textAnchor="middle"
                                                            fill={isToday ? '#FFFFFF' : '#888888'}
                                                            fontWeight={isToday ? 700 : 400}
                                                            fontSize={10}
                                                        >
                                                            {payload.value}
                                                        </text>
                                                    );
                                                }}
                                            />
                                            <YAxis
                                                domain={[0, 10]}
                                                ticks={[0, 2, 6, 8, 10]}
                                                tick={{ fill: '#888888', fontSize: 10 }}
                                                axisLine={false}
                                                tickLine={false}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="pleasantness"
                                                stroke="#96860D"
                                                strokeWidth={1.5}
                                                fill="url(#tmd-grad-pleasant)"
                                                dot={false}
                                                isAnimationActive={false}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="energy"
                                                stroke="#905D1D"
                                                strokeWidth={1.5}
                                                fill="url(#tmd-grad-energy)"
                                                dot={false}
                                                isAnimationActive={false}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>

                                {/* Info row */}
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                                        style={{ background: '#5E421F' }}
                                    >
                                        <Info className="w-3.5 h-3.5" style={{ color: '#E0DBC0' }} />
                                    </div>
                                    <span className="text-sm" style={{ color: 'rgba(255,255,255,0.7)' }}>
                                        Vote Pattern builds with more check-ins
                                    </span>
                                </div>
                            </div>

                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
