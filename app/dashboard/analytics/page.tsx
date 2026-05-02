"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import { useWorkspace } from "@/context/WorkspaceContext";
import { moodService } from "@/services/mood";
import { MoodResponse, MoodAnalysis } from "@/types/api";
import { MoodChart } from "@/components/MoodChart";
import { Loader2 } from "lucide-react";
import { FLAGS } from "@/lib/feature-flags";

import { NavigationMenu } from "@/components/dashboard/NavigationMenu";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/ui/logo";

export default function AnalyticsPage() {
    if (!FLAGS.analytics) notFound();
    const { currentWorkspace } = useWorkspace();
    const { isAdmin } = useAuth();
    const [activeTab, setActiveTab] = useState<"me" | "team">("me");
    const [teamDays, setTeamDays] = useState<7 | 30 | 0>(7);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Data states
    const [history, setHistory] = useState<MoodResponse[]>([]);
    const [analysis, setAnalysis] = useState<MoodAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);



    useEffect(() => {
        // ... (existing logic)
        if (currentWorkspace?.id) {
            if (activeTab === "me") loadHistory(currentWorkspace.id);
            else if (activeTab === "team" && isAdmin) loadTeamAnalysis(currentWorkspace.id, teamDays);
        }
    }, [currentWorkspace, activeTab, teamDays, isAdmin]);

    const loadHistory = async (workspaceId: string) => {
        setIsLoading(true);
        try {
            const res = await moodService.getMyMoodHistory(workspaceId, 30);
            if (res.successfully && res.data) setHistory(res.data);
        } catch (error) { console.error(error); } finally { setIsLoading(false); }
    };

    const loadTeamAnalysis = async (workspaceId: string, days: number) => {
        setIsLoading(true);
        try {
            const res = await moodService.getTeamAnalysis(workspaceId, days);
            if (res.successfully && res.data) setAnalysis(res.data);
        } catch (error) { console.error(error); } finally { setIsLoading(false); }
    };

    return (
        <div className="flex h-full flex-col bg-background text-foreground transition-colors min-h-screen">
            <NavigationMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

            <div className="sticky top-0 z-30 p-4 pb-0 bg-background/80 backdrop-blur-md">
                <div className="flex items-center justify-between mb-4 bg-black/95 px-6 py-4 rounded-[2rem] border border-white/5 shadow-2xl">
                    <Logo size="md" />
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
                        {([7, 30, 0] as const).map(d => (
                            <button
                                key={d}
                                onClick={() => setTeamDays(d)}
                                className={`px-3 py-1 rounded-full text-xs font-medium border ${teamDays === d ? "bg-primary text-primary-foreground border-primary" : "bg-transparent border-border text-foreground/60"}`}
                            >
                                {d === 7 ? "7 Days" : d === 30 ? "30 Days" : "All Time"}
                            </button>
                        ))}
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
                                        {analysis.average_x?.toFixed(1) ?? "-"}
                                    </div>
                                </div>
                                <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
                                    <div className="text-foreground/60 text-sm mb-1">Avg Pleasantness</div>
                                    <div className="text-3xl font-bold text-green-500">
                                        {analysis.average_y?.toFixed(1) ?? "-"}
                                    </div>
                                </div>
                            </div>

                            {/* Top Tags */}
                            {analysis.top_tags && analysis.top_tags.length > 0 && (
                                <div className="bg-card p-6 rounded-3xl border border-border shadow-sm">
                                    <h2 className="text-lg font-bold mb-4">Team Feeling</h2>
                                    <div className="flex flex-wrap gap-2">
                                        {analysis.top_tags.map((tag, i) => (
                                            <span key={i} className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-sm text-primary">{tag}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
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
