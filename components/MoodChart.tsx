"use client";

import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Legend
} from "recharts";
import { MoodResponse } from "@/types/api";

interface MoodChartProps {
    data: MoodResponse[];
}

export function MoodChart({ data }: MoodChartProps) {
    if (!data || data.length === 0) {
        return <div className="text-center text-foreground/40 py-8">No mood data available</div>;
    }

    // Process data: revert order (API usually returns latest first) and format date
    const chartData = [...data].reverse().map(mood => ({
        ...mood,
        date: new Date(mood.created_at!).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        energy: mood.y,
        pleasantness: mood.x
    }));

    return (
        <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    data={chartData}
                    margin={{
                        top: 5,
                        right: 10,
                        left: -20,
                        bottom: 5,
                    }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
                    <XAxis
                        dataKey="date"
                        stroke="currentColor"
                        opacity={0.4}
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        domain={[0, 10]}
                        stroke="currentColor"
                        opacity={0.4}
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: "var(--background)",
                            borderColor: "var(--border)",
                            borderRadius: "12px",
                        }}
                        itemStyle={{ color: "var(--foreground)" }}
                        labelStyle={{ color: "var(--foreground)", marginBottom: "4px" }}
                    />
                    <Legend />
                    <Line
                        type="monotone"
                        dataKey="energy"
                        name="Energy"
                        stroke="#8884d8"
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                    />
                    <Line
                        type="monotone"
                        dataKey="pleasantness"
                        name="Pleasantness"
                        stroke="#82ca9d"
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        activeDot={{ r: 6 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}
