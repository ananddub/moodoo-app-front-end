"use client";

import { useEffect, useState } from "react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { moodService } from "@/services/mood";
import { MoodResponse } from "@/types/api";
import { MoodChart } from "@/components/MoodChart";
import { Loader2 } from "lucide-react";

import { NavigationMenu } from "@/components/dashboard/NavigationMenu";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

export default function AnalyticsPage() {
    const { currentWorkspace } = useWorkspace();
    const { isAdmin } = useAuth();
    const [activeTab, setActiveTab] = useState<"me" | "team">("me");
    const [teamPeriod, setTeamPeriod] = useState<"weekly" | "monthly">("weekly");
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Data states
    const [history, setHistory] = useState<MoodResponse[]>([]);
    const [analysis, setAnalysis] = useState<any>(null); // Type: MoodAnalysis
    const [isLoading, setIsLoading] = useState(false);



    useEffect(() => {
        // ... (existing logic)
        if (currentWorkspace?.id) {
            if (activeTab === "me") loadHistory(currentWorkspace.id);
            else if (activeTab === "team" && isAdmin) loadTeamAnalysis(currentWorkspace.id, teamPeriod);
        }
    }, [currentWorkspace, activeTab, teamPeriod, isAdmin]);

    const loadHistory = async (workspaceId: string) => {
        setIsLoading(true);
        try {
            const res = await moodService.getMyMoodHistory(workspaceId, 30);
            if (res.successfully && res.data) setHistory(res.data);
        } catch (error) { console.error(error); } finally { setIsLoading(false); }
    };

    const loadTeamAnalysis = async (workspaceId: string, period: "weekly" | "monthly") => {
        setIsLoading(true);
        try {
            const res = period === "weekly" ? await moodService.getWeeklyAnalysis(workspaceId) : await moodService.getMonthlyAnalysis(workspaceId);
            if (res.successfully && res.data) setAnalysis(res.data);
        } catch (error) { console.error(error); } finally { setIsLoading(false); }
    };

    return (
        <div className="flex h-full flex-col bg-background text-foreground transition-colors min-h-screen">
            <NavigationMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

            <div className="sticky top-0 z-30 p-4 pb-0 bg-background/80 backdrop-blur-md">
                <div className="flex items-center justify-between mb-4 bg-black/95 px-6 py-4 rounded-[2rem] border border-white/5 shadow-2xl">
                    <h1 className="text-xl font-bold tracking-tight text-white select-none">moo.doo</h1>
                    <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(true)} className="rounded-full hover:bg-white/10 text-white">
                        <Menu className="w-6 h-6" />
                    </Button>
                </div>
                <h1 className="text-2xl font-bold px-2 mb-2">Mood Analytics</h1>
            </div>

            {/* Main Tabs - Team Insights only for admins */}
            <div className="flex gap-2 mb-6 bg-muted/20 p-1 rounded-xl">
                <button
                    onClick={() => setActiveTab("me")}
                    className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${activeTab === "me"
                        ? "bg-background shadow-sm text-foreground"
                        : "text-foreground/60 hover:text-foreground"
                        }`}
                >
                    My History
                </button>
                {isAdmin && (
                    <button
                        onClick={() => setActiveTab("team")}
                        className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${activeTab === "team"
                            ? "bg-background shadow-sm text-foreground"
                            : "text-foreground/60 hover:text-foreground"
                            }`}
                    >
                        Team Insights
                    </button>
                )}
            </div>

            {activeTab === "me" ? (
                <div className="space-y-6">
                    <div className="bg-card p-4 rounded-3xl border border-border shadow-sm">
                        <h2 className="text-lg font-bold mb-4 px-2">Your Mood Trends</h2>
                        {isLoading ? (
                            <div className="h-[300px] flex items-center justify-center">
                                <Loader2 className="animate-spin text-primary" />
                            </div>
                        ) : (
                            <MoodChart data={history} />
                        )}
                    </div>
                    <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
                        <h2 className="text-lg font-bold mb-2">Personal Insights</h2>
                        <p className="text-foreground/60 text-sm">
                            Your mood history helps you understand your personal energy and pleasantness patterns over time.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Period Switcher */}
                    <div className="flex justify-end gap-2 mb-2">
                        <button
                            onClick={() => setTeamPeriod("weekly")}
                            className={`px-3 py-1 rounded-full text-xs font-medium border ${teamPeriod === "weekly" ? "bg-primary text-primary-foreground border-primary" : "bg-transparent border-border text-foreground/60"}`}
                        >
                            Weekly
                        </button>
                        <button
                            onClick={() => setTeamPeriod("monthly")}
                            className={`px-3 py-1 rounded-full text-xs font-medium border ${teamPeriod === "monthly" ? "bg-primary text-primary-foreground border-primary" : "bg-transparent border-border text-foreground/60"}`}
                        >
                            Monthly
                        </button>
                    </div>

                    {isLoading ? (
                        <div className="h-[300px] flex items-center justify-center">
                            <Loader2 className="animate-spin text-primary" />
                        </div>
                    ) : analysis ? (
                        <>
                            {/* Key Metrics */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
                                    <div className="text-foreground/60 text-sm mb-1">Avg Energy</div>
                                    <div className="text-3xl font-bold text-primary">
                                        {analysis.average_X?.toFixed(1) || "-"}
                                    </div>
                                </div>
                                <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
                                    <div className="text-foreground/60 text-sm mb-1">Avg Pleasantness</div>
                                    <div className="text-3xl font-bold text-green-500">
                                        {analysis.average_Y?.toFixed(1) || "-"}
                                    </div>
                                </div>
                            </div>

                            {/* Member Breakdown */}
                            <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
                                <h2 className="text-lg font-bold mb-4">Member Breakdown</h2>
                                <div className="space-y-4">
                                    {analysis.member_moods?.map((m: any) => (
                                        <div key={m.user_id} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                                            <div>
                                                <div className="font-medium text-sm">{m.user_name || "Unknown User"}</div>
                                                <div className="text-xs text-foreground/40">{m.entry_count} entries</div>
                                            </div>
                                            <div className="flex gap-3 text-sm">
                                                <div className="flex flex-col items-end">
                                                    <span className="text-[10px] text-foreground/40 uppercase">Energy</span>
                                                    <span className="font-semibold">{m.average_X?.toFixed(1)}</span>
                                                </div>
                                                <div className="flex flex-col items-end">
                                                    <span className="text-[10px] text-foreground/40 uppercase">Pleasant</span>
                                                    <span className="font-semibold">{m.average_Y?.toFixed(1)}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {(!analysis.member_moods || analysis.member_moods.length === 0) && (
                                        <div className="text-center text-foreground/40 py-4 text-sm">
                                            No member data available for this period.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="text-center text-foreground/40 py-8">
                            Select a period to view team insights.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
