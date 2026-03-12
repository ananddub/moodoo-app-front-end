"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Info, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect, Suspense } from "react";
import { workspaceService } from "@/services/workspace";
import { InvitationResponse, WorkspaceResponse } from "@/types/api";
import { useAuth } from "@/context/AuthContext";

function PendingInviteContent() {
    const { user } = useAuth();
    const searchParams = useSearchParams();
    const router = useRouter();
    const email = searchParams.get("email") || user?.email || "";
    const [invitation, setInvitation] = useState<InvitationResponse | null>(null);
    const [workspaceDetails, setWorkspaceDetails] = useState<WorkspaceResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isActionLoading, setIsActionLoading] = useState(false);

    useEffect(() => {
        const fetchInvite = async () => {
            setIsLoading(true);
            try {
                const res = await workspaceService.listInvitations();
                if (res.successfully && res.data && res.data.length > 0) {
                    const invite = res.data[0];
                    setInvitation(invite);

                    if (invite.id) {
                        const wsRes = await workspaceService.getWorkspace(invite.id);
                        if (wsRes.successfully && wsRes.data) {
                            setWorkspaceDetails(wsRes.data);
                        }
                    }
                }
            } catch (err) {
                console.error("Failed to fetch invitation details", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchInvite();
    }, []);

    const handleAccept = async () => {
        if (!invitation?.id || isActionLoading) return;
        setIsActionLoading(true);
        try {
            const res = await workspaceService.acceptInvitation(invitation.id);
            if (res.successfully) {
                router.push("/dashboard");
            }
        } catch (err) {
            console.error("Failed to accept invitation", err);
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleDecline = async () => {
        if (!invitation?.id || isActionLoading) return;
        setIsActionLoading(true);
        try {
            const res = await workspaceService.rejectInvitation(invitation.id);
            if (res.successfully) {
                router.push("/signup");
            }
        } catch (err) {
            console.error("Failed to reject invitation", err);
        } finally {
            setIsActionLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col min-h-screen bg-[#111111] items-center justify-center">
                <Loader2 className="w-10 h-10 text-[#E3C804] animate-spin" />
            </div>
        );
    }

    const hubName = invitation?.name || "Moo.doo Hub";
    const teamCount = workspaceDetails?.stats?.total_members || 10;
    const inviterEmail = "The Hub Admin"; // Placeholder since backend doesn't provide this yet

    const inviteDateStr = invitation?.invited_at
        ? new Date(invitation.invited_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })
        : "Recently";

    return (
        <div className="flex flex-col min-h-screen bg-[#111111] text-white font-sans">
            {/* Top Banner */}
            <div className="w-full flex justify-center pt-8 pb-12">
                <div className="bg-[#1D1E22] border border-white/5 rounded-full py-2 px-4 flex items-center justify-between min-w-[320px]">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                        <span className="text-[11px] text-white/60 font-medium">
                            Confirmed as <span className="text-[#10B981]">{email}</span>
                        </span>
                    </div>
                    <button onClick={() => router.push("/signup")} className="text-[11px] font-bold text-white hover:underline uppercase tracking-tight ml-4">
                        Change
                    </button>
                </div>
            </div>

            <div className="flex-1 max-w-sm mx-auto w-full px-6 flex flex-col items-center">
                <p className="text-[11px] text-white/30 font-medium mb-3">
                    Today, {inviteDateStr}
                </p>
                <h1 className="text-2xl font-bold text-white mb-10 tracking-tight">
                    Pending invite
                </h1>

                {/* Yellow Avatar Square */}
                <div className="w-24 h-24 bg-[#E3C804] rounded-[2rem] flex items-end justify-center overflow-hidden mb-8 shadow-lg shadow-black/20">
                    <div className="w-16 h-16 bg-white rounded-full translate-y-4" />
                </div>

                {/* Invite Text */}
                <div className="text-center mb-10 space-y-2">
                    <p className="text-xl font-bold leading-tight px-2 text-white">
                        <span className="text-white">{inviterEmail}</span> has invited you to join the {hubName}
                    </p>
                </div>

                {/* Grey Boxes placeholders */}
                <div className="flex gap-2 mb-4">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <div key={i} className="w-12 h-12 bg-[#222222] rounded-lg border border-white/5" />
                    ))}
                </div>

                <p className="text-[11px] text-white/40 font-medium mb-12">
                    {teamCount} members from your team have already joined the hub
                </p>

                {/* Action Buttons */}
                <div className="w-full space-y-3 mb-6">
                    <Button
                        onClick={handleAccept}
                        disabled={isActionLoading}
                        className="w-full bg-[#E3C804] hover:bg-[#E3C804]/90 text-black font-bold py-7 rounded-2xl text-lg transition-all active:scale-[0.98]"
                    >
                        {isActionLoading ? <Loader2 className="animate-spin" /> : "Accept Invite"}
                    </Button>
                    <Button
                        onClick={handleDecline}
                        variant="outline"
                        disabled={isActionLoading}
                        className="w-full bg-transparent border-2 border-[#E3C804] text-[#E3C804] hover:bg-[#E3C804]/5 font-bold py-7 rounded-2xl text-lg transition-all active:scale-[0.98]"
                    >
                        Decline
                    </Button>
                </div>

                <p className="text-[11px] text-white/30 font-medium mb-12">
                    Your invitation will expire in 10 days
                </p>

                {/* OR Divider */}
                <div className="w-full flex items-center gap-4 mb-8">
                    <div className="flex-1 h-[1px] bg-white/5" />
                    <span className="text-[11px] text-white/20 font-bold">OR</span>
                    <div className="flex-1 h-[1px] bg-white/5" />
                </div>

                {/* Bottom Change Card */}
                <div className="w-full bg-[#1D1E22] rounded-2xl p-4 flex items-center justify-between border border-white/5 mb-10">
                    <span className="text-sm text-white/60 font-medium">
                        Not the right hub?
                    </span>
                    <Button
                        onClick={() => router.push("/signup")}
                        className="bg-transparent border-2 border-[#E3C804] text-[#E3C804] hover:bg-[#E3C804]/5 font-bold rounded-xl text-xs py-2 px-4 h-auto"
                    >
                        Change Email
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function PendingInvitePage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#111111]" />}>
            <PendingInviteContent />
        </Suspense>
    );
}
