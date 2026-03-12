"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useWorkspace } from "@/context/WorkspaceContext";
import { moodService } from "@/services/mood";
import { MoodAnalysis, MoodResponse } from "@/types/api";
import { useRouter } from "next/navigation";
import { MoodFlower } from "@/components/MoodFlower";
import { PostCheckInActions } from "@/components/mood/PostCheckInActions";
import { MoodTagSelection } from "@/components/mood/MoodTagSelection";
import { Button } from "@/components/ui/button";
import { TeamMoodDetails } from "@/components/dashboard/TeamMoodDetails";
import { MyMoodDetails } from "@/components/dashboard/MyMoodDetails";
import { PaymentHistory } from "@/components/dashboard/PaymentHistory";
import { UserManagement } from "@/components/dashboard/UserManagement";
import { ShareResourceModal } from "@/components/dashboard/PostCheckIn/ShareResourceModal";
import { FindInspirationModal } from "@/components/dashboard/PostCheckIn/FindInspirationModal";
import { getMoodColor } from "@/lib/mood-constants";
import { NavigationMenu } from "@/components/dashboard/NavigationMenu";
import Link from "next/link";

type CheckInStep = "input" | "tags" | "actions";

export default function DashboardPage() {
    const router = useRouter();
    const { user, isAdmin, isLoading: isAuthLoading } = useAuth();
    const { currentWorkspace, isLoading: isWorkspaceLoading } = useWorkspace();

    // Check-in Flow State
    const [checkInStep, setCheckInStep] = useState<CheckInStep>("input");
    const [currentMood, setCurrentMood] = useState<{ x: number, y: number }>({ x: 5, y: 5 });
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Dynamic Background
    const moodColor = getMoodColor(currentMood.x, currentMood.y);

    // Data State
    const [moodAnalysis, setMoodAnalysis] = useState<MoodAnalysis | null>(null);
    const [myMoodHistory, setMyMoodHistory] = useState<MoodResponse[]>([]);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Modals
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isInspirationModalOpen, setIsInspirationModalOpen] = useState(false);

    const loadData = useCallback(() => {
        if (!currentWorkspace?.id) return;

        // Load Team Analysis (Admin Only - backend requires can_view_analysis)
        if (isAdmin) {
            moodService.getWeeklyAnalysis(currentWorkspace.id)
                .then(res => {
                    if (res.successfully && res.data) {
                        setMoodAnalysis(res.data);
                    }
                })
                .catch(err => console.error("Failed to load team mood", err));
        }

        // Load My Mood History (All Users)
        moodService.getMyMoodHistory(currentWorkspace.id, 30)
            .then(res => {
                if (res.successfully && res.data) {
                    setMyMoodHistory(res.data);
                }
            })
            .catch(err => {
                console.error("Failed to load history", err);
                setMyMoodHistory([]);
            });
    }, [currentWorkspace?.id, isAdmin]);

    useEffect(() => {
        if (!isAuthLoading && !isWorkspaceLoading && !user) {
            router.push("/signin");
        } else {
            loadData();
        }
    }, [isWorkspaceLoading, isAuthLoading, user, router, loadData]);

    const handleContinueToTags = () => {
        setCheckInStep("tags");
    };

    const handleBackToInput = () => {
        setCheckInStep("input");
    };

    const handleSubmitCheckIn = async (tags: string[]) => {
        if (!currentWorkspace?.id || isSubmitting) return;
        setIsSubmitting(true);
        setSelectedTags(tags);

        try {
            await moodService.submitMood(currentWorkspace.id, {
                x: Math.round(currentMood.x),
                y: Math.round(currentMood.y)
                // TODO: Backend does not accept tags yet
            });
            // Move to Actions step
            setCheckInStep("actions");
            // Refresh data in background
            loadData();
        } catch (error) {
            console.error("Failed to submit mood", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCloseCheckIn = () => {
        setCheckInStep("input");
        setCurrentMood({ x: 5, y: 5 });
        setSelectedTags([]);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Derived view state
    const latestMood = myMoodHistory.length > 0 ? myMoodHistory[0] : null;

    return (
        <div
            className="flex flex-col min-h-screen text-white overflow-hidden font-sans transition-colors duration-700 ease-in-out"
            style={{
                background: `radial-gradient(circle at 50% 20%, ${moodColor}15, #111A22 70%)`
            }}
        >
            <NavigationMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

            {/* Header */}
            <header className="flex items-center justify-between p-6 w-full sticky top-0 z-50 bg-[#111A22]/80 backdrop-blur-md">
                <Link href="/" className="select-none">
                    <h1 className="text-xl font-black tracking-tighter text-white">
                        moo·doo
                    </h1>
                </Link>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setIsMenuOpen(true)}
                    className="text-white hover:bg-white/10 rounded-xl"
                >
                    <div className="flex flex-col gap-1.5 items-end">
                        <div className="w-6 h-[2px] bg-white rounded-full" />
                        <div className="w-4 h-[2px] bg-white rounded-full" />
                    </div>
                </Button>
            </header>

            <main className="flex-1 flex flex-col p-6 max-w-lg mx-auto w-full">

                {/* Admin Welcome Section */}
                {isAdmin && checkInStep === "input" && (
                    <div className="mb-8 animate-in fade-in duration-300">
                        {/* Greeting */}
                        <div className="mb-1">
                            <p className="text-[11px] text-white/40 font-medium">Welcome Back, Admin</p>
                            <p className="text-sm text-white font-semibold">
                                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                            </p>
                        </div>

                        {/* Joined Since Badge */}
                        <div className="my-4">
                            <div className="inline-block px-6 py-2.5 rounded-full text-white text-xs font-bold"
                                style={{ background: 'linear-gradient(135deg, #F04438 0%, #E3C804 50%, #4CAF50 100%)' }}>
                                Joined since August 2025
                            </div>
                        </div>
                    </div>
                )}

                {/* User Check-in Flow - Available to Everyone */}
                <div className="relative flex-1 flex flex-col min-h-[500px] mb-10">

                    {/* Step 1: Input Grid + Inline Tag Selection */}
                    {checkInStep === "input" && (
                        <div className="flex-1 flex flex-col items-center justify-center animate-in fade-in duration-300">
                            {/* Axis Labels */}
                            <div className="absolute top-0 left-0 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#5A8A9A]">
                                Pleasantness <span className="text-xs">→</span>
                            </div>
                            <div className="absolute right-[-40px] top-1/2 -translate-y-1/2 rotate-90 flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#5A8A9A]">
                                Energy <span className="text-xs">→</span>
                            </div>

                            {/* Interaction Grid */}
                            <div className="relative w-full aspect-square border border-[#2A4A5A]/60 rounded-3xl flex items-center justify-center p-8 mb-8">
                                <div className="absolute inset-4 opacity-[0.08] pointer-events-none"
                                    style={{
                                        backgroundImage: `radial-gradient(circle, #5A8A9A 1px, transparent 1px)`,
                                        backgroundSize: '18px 18px'
                                    }}
                                />
                                {/* Sliders Indicators - Interactive */}
                                <div
                                    className="absolute top-0 left-10 right-10 flex justify-center items-center h-10 cursor-pointer"
                                    onMouseDown={(e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        const handleMove = (moveEvent: MouseEvent) => {
                                            const x = Math.max(0, Math.min(1, (moveEvent.clientX - rect.left) / rect.width));
                                            setCurrentMood(prev => ({ ...prev, x: x * 10 }));
                                        };
                                        const handleUp = () => {
                                            window.removeEventListener('mousemove', handleMove);
                                            window.removeEventListener('mouseup', handleUp);
                                        };
                                        window.addEventListener('mousemove', handleMove);
                                        window.addEventListener('mouseup', handleUp);
                                        handleMove(e as any);
                                    }}
                                    onTouchMove={(e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        const touch = e.touches[0];
                                        const x = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width));
                                        setCurrentMood(prev => ({ ...prev, x: x * 10 }));
                                    }}
                                >
                                    <div className="w-full h-[1px] bg-[#2A4A5A]/40 relative">
                                        <div
                                            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.4)] border-2 border-white/30"
                                            style={{ left: `${currentMood.x * 10}%` }}
                                        />
                                    </div>
                                </div>
                                <div
                                    className="absolute right-0 top-10 bottom-10 flex justify-center items-center w-10 cursor-pointer"
                                    onMouseDown={(e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        const handleMove = (moveEvent: MouseEvent) => {
                                            // Y=10 is Top, Y=0 is Bottom
                                            const y = 1 - Math.max(0, Math.min(1, (moveEvent.clientY - rect.top) / rect.height));
                                            setCurrentMood(prev => ({ ...prev, y: y * 10 }));
                                        };
                                        const handleUp = () => {
                                            window.removeEventListener('mousemove', handleMove);
                                            window.removeEventListener('mouseup', handleUp);
                                        };
                                        window.addEventListener('mousemove', handleMove);
                                        window.addEventListener('mouseup', handleUp);
                                        handleMove(e as any);
                                    }}
                                    onTouchMove={(e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        const touch = e.touches[0];
                                        const y = 1 - Math.max(0, Math.min(1, (touch.clientY - rect.top) / rect.height));
                                        setCurrentMood(prev => ({ ...prev, y: y * 10 }));
                                    }}
                                >
                                    <div className="h-full w-[1px] bg-[#2A4A5A]/40 relative">
                                        <div
                                            className="absolute left-1/2 -translate-x-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.4)] border-2 border-white/30"
                                            style={{ top: `${100 - (currentMood.y * 10)}%` }}
                                        />
                                    </div>
                                </div>

                                {/* Central Mood Graphic */}
                                <div className="relative z-10 w-full h-full flex items-center justify-center">
                                    <MoodFlower value={currentMood} onMoodChange={setCurrentMood} />
                                </div>
                            </div>

                            {/* Possible Feelings - Inline Tag Selection */}
                            <div className="w-full space-y-5">
                                <h3 className="text-lg font-bold text-white">Possible Feelings</h3>
                                <MoodTagSelection
                                    x={currentMood.x}
                                    y={currentMood.y}
                                    onContinue={handleSubmitCheckIn}
                                    isEmbedded={true}
                                />
                            </div>
                        </div>
                    )}

                    {/* Step 2: Tag Selection (Full Page - fallback) */}
                    {checkInStep === "tags" && (
                        <MoodTagSelection
                            x={currentMood.x}
                            y={currentMood.y}
                            onBack={handleBackToInput}
                            onContinue={handleSubmitCheckIn}
                        />
                    )}

                    {/* Step 3: Post Check-in Actions */}
                    {checkInStep === "actions" && (
                        <div className="flex-1 w-full h-full">
                            <PostCheckInActions
                                X={currentMood.x}
                                Y={currentMood.y}
                                tags={selectedTags}
                                onClose={handleCloseCheckIn}
                            />
                        </div>
                    )}
                </div>

                {/* Dashboard Secondary Cards */}
                {checkInStep === "input" && (
                    <div className="space-y-4 pb-10">
                        {/* Pro Plan Card - Admin Only, above Team Mood */}
                        {isAdmin && (
                            <div className="bg-[#141E28] rounded-2xl p-5 border border-[#2A4A5A]/40">
                                <h3 className="text-xl font-bold text-white text-center mb-1">Pro Plan</h3>
                                <p className="text-xs text-white/50 text-center mb-3">
                                    Next Payment: <span className="text-white font-semibold">10 November 2025</span>
                                </p>
                                <div className="flex items-center justify-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-red-500" />
                                    <span className="text-[11px] text-white/30 tracking-widest">●●●● ●●●● ●●●● 0000</span>
                                </div>
                            </div>
                        )}

                        {/* Team Mood - Admin Only */}
                        {isAdmin && (
                            <TeamMoodDetails
                                data={moodAnalysis}
                                totalMembers={currentWorkspace?.stats?.total_members || 0}
                            />
                        )}

                        {/* My Mood - Visible to Everyone */}
                        <MyMoodDetails
                            latestMood={latestMood}
                            history={myMoodHistory}
                            workspaceId={currentWorkspace?.id}
                            onShare={() => setIsShareModalOpen(true)}
                        />

                        {/* Payment History - Admin Only */}
                        {isAdmin && (
                            <PaymentHistory />
                        )}

                        {/* User Management - Admin Only */}
                        {isAdmin && currentWorkspace?.id && (
                            <UserManagement workspaceId={currentWorkspace.id} />
                        )}
                    </div>
                )}
            </main>

            <ShareResourceModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                moodName={latestMood?.mood_name || "Current Mood"}
            />

            <FindInspirationModal
                isOpen={isInspirationModalOpen}
                onClose={() => setIsInspirationModalOpen(false)}
            />
        </div >
    );
}