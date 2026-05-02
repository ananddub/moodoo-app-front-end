"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { useWorkspace } from "@/context/WorkspaceContext";
import { moodService } from "@/services/mood";
import { subscriptionService } from "@/services/subscriptions";
import { MoodAnalysis, MoodResponse, SubscriptionWithPlanResponse } from "@/types/api";
import { useRouter } from "next/navigation";
import { MoodFlower } from "@/components/MoodFlower";
import { MoodTagSelection } from "@/components/mood/MoodTagSelection";
import { PositiveActionCard } from "@/components/mood/PositiveActionCard";
import { NegativeActionCard } from "@/components/mood/NegativeActionCard";
import { ShareResourceModal } from "@/components/dashboard/PostCheckIn/ShareResourceModal";
import { Button } from "@/components/ui/button";
import { TeamMoodDetails } from "@/components/dashboard/TeamMoodDetails";
import { MyMoodDetails } from "@/components/dashboard/MyMoodDetails";
import { PaymentHistory } from "@/components/dashboard/PaymentHistory";
import { UserManagement } from "@/components/dashboard/UserManagement";
import { FindInspirationModal } from "@/components/dashboard/PostCheckIn/FindInspirationModal";
import { getMoodColor } from "@/lib/mood-constants";
import { NavigationMenu } from "@/components/dashboard/NavigationMenu";
import { FLAGS } from "@/lib/feature-flags";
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
    const [currentSubscription, setCurrentSubscription] = useState<SubscriptionWithPlanResponse | null>(null);
    const [isSubscriptionLoading, setIsSubscriptionLoading] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Modals
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isInspirationModalOpen, setIsInspirationModalOpen] = useState(false);

    const loadData = useCallback(() => {
        if (!currentWorkspace?.id) return;

        // Load Team Analysis + Subscription (Admin Only)
        if (isAdmin) {
            moodService.getTeamAnalysis(currentWorkspace.id, 7)
                .then(res => {
                    if (res.successfully && res.data) {
                        setMoodAnalysis(res.data);
                    }
                })
                .catch(err => console.error("Failed to load team mood", err));

            setIsSubscriptionLoading(true);
            subscriptionService.getWorkspaceSubscription(currentWorkspace.id)
                .then(async res => {
                    if (res.successfully && res.data?.id) {
                        const detailsRes = await subscriptionService.getSubscriptionWithPlan(res.data.id);
                        if (detailsRes.successfully && detailsRes.data) {
                            setCurrentSubscription(detailsRes.data);
                        }
                    }
                })
                .catch(() => { }) // No subscription yet — that's fine
                .finally(() => setIsSubscriptionLoading(false));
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
                y: Math.round(currentMood.y),
                tags,
            });
            // Move to Actions step
            setCheckInStep("actions");
            // Refresh data in background
            loadData();
        } catch (error: any) {
            console.error("Failed to submit mood", error);
            if (error.response) {
                console.error("Error response data:", error.response.data);
            }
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
            className="flex flex-col min-h-screen text-white overflow-hidden font-sans transition-colors duration-200 ease-linear"
            style={{
                backgroundColor: (checkInStep === "input" || checkInStep === "actions") ? getMoodColor(currentMood.x, currentMood.y) : `#797262`
            }}
        >
            <NavigationMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
            <ShareResourceModal
                isOpen={isShareModalOpen}
                onClose={() => setIsShareModalOpen(false)}
                moodName={latestMood?.mood_name || "Current Mood"}
                workspaceId={currentWorkspace?.id}
            />

            {/* Header */}
            <header 
                className="flex items-center justify-between p-6 w-full sticky top-0 z-50 backdrop-blur-md transition-colors duration-200 ease-linear"
                style={{
                    backgroundColor: (checkInStep === "input" || checkInStep === "actions") ? `${getMoodColor(currentMood.x, currentMood.y)}CC` : `#797262CC`
                }}
            >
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

                {/* User Check-in Flow - Available to Everyone */}
                <div className="relative flex-1 flex flex-col min-h-[500px] mb-10">

                    {/* Shared Grid & Action Area */}
                    {(checkInStep === "input" || checkInStep === "actions") && (
                        <div className="flex-1 flex flex-col w-full">

                            {/* Interaction Area (flex-1 so it takes remaining space above the card) */}
                            <div className="relative flex-1 w-full flex items-center justify-center mb-6 mt-4">
                                {/* Dotted background */}
                                <div className="absolute inset-0 opacity-20 pointer-events-none"
                                    style={{
                                        backgroundImage: `radial-gradient(circle, #ffffff 1.5px, transparent 1.5px)`,
                                        backgroundSize: '24px 24px',
                                        backgroundPosition: 'center'
                                    }}
                                />

                                {/* Pleasantness Axis (Top) */}
                                <div
                                    className="absolute top-0 left-0 right-0 h-10 -mt-5 flex items-center cursor-pointer z-20"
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
                                    <div className="absolute top-0 left-0 text-[12px] font-bold text-white tracking-widest whitespace-nowrap -mt-6">
                                        Pleasantness &rarr;
                                    </div>
                                    <div className="w-full h-[1px] bg-white relative">
                                        <div
                                            className="absolute bg-white rounded-[8px] shadow-[0_2px_4px_rgba(0,0,0,0.25)]"
                                            style={{ 
                                                width: '20px', 
                                                height: '8px', 
                                                left: `${currentMood.x * 10}%`, 
                                                top: '50%',
                                                marginTop: '-4px',
                                                marginLeft: '-10px'
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Energy Axis (Right) */}
                                <div
                                    className="absolute right-0 top-0 bottom-0 w-10 -mr-5 flex justify-center cursor-pointer z-20"
                                    onMouseDown={(e) => {
                                        const rect = e.currentTarget.getBoundingClientRect();
                                        const handleMove = (moveEvent: MouseEvent) => {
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
                                    <div className="h-full w-[1px] bg-white relative">
                                        <div className="absolute bottom-0 right-0 text-[12px] font-bold text-white -rotate-90 origin-bottom-right whitespace-nowrap tracking-widest -mr-6">
                                            &uarr; Energy
                                        </div>
                                        <div
                                            className="absolute bg-white rounded-[8px] shadow-[0_2px_4px_rgba(0,0,0,0.25)]"
                                            style={{ 
                                                width: '8px', 
                                                height: '20px', 
                                                top: `${100 - (currentMood.y * 10)}%`, 
                                                left: '50%',
                                                marginTop: '-10px',
                                                marginLeft: '-4px'
                                            }}
                                        />
                                    </div>
                                </div>



                                {/* Central Mood Graphic */}
                                <div className="relative z-10 w-full h-full flex items-center justify-center p-8">
                                    <MoodFlower value={currentMood} onMoodChange={setCurrentMood} />
                                </div>
                            </div>

                            {/* Bottom Card Area */}
                            {checkInStep === "input" ? (
                                <div className="w-full bg-white/10 backdrop-blur-xl border border-white/20 p-5 rounded-3xl shadow-lg z-30 relative animate-in fade-in slide-in-from-bottom-4 duration-300">
                                    <h3 className="text-white font-bold mb-4">Possible Feelings</h3>
                                    <MoodTagSelection 
                                        x={currentMood.x} 
                                        y={currentMood.y} 
                                        onContinue={handleSubmitCheckIn} 
                                        isEmbedded={true} 
                                    />
                                </div>
                            ) : (
                                <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                                    {currentMood.y >= 5 ? (
                                        <PositiveActionCard onShareClick={() => setIsShareModalOpen(true)} />
                                    ) : (
                                        <NegativeActionCard onInspirationClick={() => setIsInspirationModalOpen(true)} />
                                    )}
                                </div>
                            )}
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
                </div>

                {/* Dashboard Secondary Cards */}
                {checkInStep === "input" && (
                    <div className="space-y-4 pb-10">
                        {/* Pro Plan Card - Admin Only, above Team Mood */}
                        {isAdmin && (
                            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 shadow-lg">
                                {isSubscriptionLoading ? (
                                    <div className="flex justify-center py-2">
                                        <div className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white/60 animate-spin" />
                                    </div>
                                ) : currentSubscription ? (
                                    <>
                                        <h3 className="text-xl font-bold text-white text-center mb-1">{currentSubscription.plan_name}</h3>
                                        <p className="text-xs text-white/50 text-center mb-3">
                                            Next Payment:{" "}
                                            <span className="text-white font-semibold">
                                                {currentSubscription.expire_date
                                                    ? new Date(currentSubscription.expire_date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })
                                                    : '—'}
                                            </span>
                                        </p>
                                        <p className="text-[11px] text-white/30 text-center">
                                            {currentSubscription.amount_paise
                                                ? `₹${Math.round(currentSubscription.amount_paise / 100)} / ${currentSubscription.billing_cycle ?? 'month'}`
                                                : currentSubscription.status}
                                        </p>
                                    </>
                                ) : (
                                    <p className="text-sm text-white/40 text-center py-1">No active subscription</p>
                                )}
                            </div>
                        )}

                        {/* Team Mood - Admin Only */}
                        {isAdmin && FLAGS.teamMoodSection && (
                            <TeamMoodDetails
                                data={moodAnalysis}
                                totalMembers={currentWorkspace?.stats?.total_members || 0}
                                onTimeRangeChange={days => {
                                    if (currentWorkspace?.id) {
                                        moodService.getTeamAnalysis(currentWorkspace.id, days)
                                            .then(res => { if (res.successfully && res.data) setMoodAnalysis(res.data); })
                                            .catch(err => console.error('Failed to reload team mood', err));
                                    }
                                }}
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
                        {isAdmin && FLAGS.paymentHistory && (
                            <PaymentHistory
                                subscription={currentSubscription}
                                isLoading={isSubscriptionLoading}
                            />
                        )}

                        {/* User Management - Admin Only */}
                        {isAdmin && FLAGS.userManagement && currentWorkspace?.id && (
                            <UserManagement workspaceId={currentWorkspace.id} />
                        )}
                    </div>
                )}
            </main>

            {FLAGS.shareResource && (
                <ShareResourceModal
                    isOpen={isShareModalOpen}
                    onClose={() => setIsShareModalOpen(false)}
                    moodName={latestMood?.mood_name || "Current Mood"}
                    workspaceId={currentWorkspace?.id}
                />
            )}

            {FLAGS.findInspiration && (
                <FindInspirationModal
                    isOpen={isInspirationModalOpen}
                    onClose={() => setIsInspirationModalOpen(false)}
                    workspaceId={currentWorkspace?.id}
                />
            )}
        </div >
    );
}