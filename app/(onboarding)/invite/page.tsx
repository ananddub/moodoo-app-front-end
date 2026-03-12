"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link2, Mail, Plus, X, ArrowLeft, Loader2 } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { workspaceService } from "@/services/workspace";
import { cn } from "@/lib/utils";

function InvitePageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const fromDashboard = searchParams.get("from") === "dashboard";
    const { currentWorkspace, isLoading: isWorkspaceLoading } = useWorkspace();
    const [invites, setInvites] = useState(["", "", ""]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        // Only redirect to hub-create if we are coming from dashboard or settings
        // If we are in the onboarding flow, we stay here to collect emails before hub-create
        if (fromDashboard && !isWorkspaceLoading && !currentWorkspace) {
            router.push("/hub-create");
        }
    }, [currentWorkspace, isWorkspaceLoading, router, fromDashboard]);

    const handleInviteChange = (index: number, value: string) => {
        const newInvites = [...invites];
        newInvites[index] = value;
        setInvites(newInvites);
    };

    const addInviteField = () => {
        setInvites([...invites, ""]);
    };

    const removeInviteField = (index: number) => {
        const newInvites = invites.filter((_, i) => i !== index);
        setInvites(newInvites);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const emailsToInvite = invites.filter(email => email.trim() !== "");

        if (!currentWorkspace?.id) {
            // Flow 6: Invite happens before HubCreate
            // Store emails in localStorage to be sent after workspace creation
            localStorage.setItem("pendingInvites", JSON.stringify(emailsToInvite));
            router.push("/hub-create");
            return;
        }

        if (emailsToInvite.length === 0) {
            if (fromDashboard) {
                router.push("/dashboard/team");
            } else {
                router.push("/dashboard");
            }
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await workspaceService.inviteMembers(currentWorkspace.id, { emails: emailsToInvite });
            if (res.successfully) {
                if (fromDashboard) {
                    router.push("/dashboard/team");
                } else {
                    router.push("/dashboard");
                }
            } else {
                alert(res.message || "Failed to send invites");
            }
        } catch (error) {
            console.error("Failed to invite members", error);
            alert("Failed to send invites");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen flex-col p-6 bg-[#121214] text-white">
            {/* Header */}
            <div className="mt-8 flex justify-between items-center">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full hover:bg-white/10 -ml-2 text-white/60 hover:text-white">
                    <ArrowLeft className="w-6 h-6" />
                </Button>
                {!fromDashboard && <span className="text-sm font-medium text-white/40">Step 3 of 6</span>}
                <div className="w-6" />
            </div>

            <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
                <div className="mb-10 text-center">
                    <h2 className="text-2xl font-bold mb-2">
                        {fromDashboard ? "Invite Team Members" : `Who else is part of ${currentWorkspace?.name || "your Hub"}?`}
                    </h2>
                    <p className="text-white/60 text-sm">
                        Just a heads-up, invitations expire after 30 days.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-3">
                        <label className="block text-sm font-medium text-white/60 pl-1">
                            Add your team members by email
                        </label>
                        {invites.map((email, index) => (
                            <div key={index} className="flex gap-2 relative group">
                                <div className="relative w-full">
                                    <Mail className={cn(
                                        "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors",
                                        "text-white/40 group-focus-within:text-[#E3C804]"
                                    )} />
                                    <Input
                                        type="email"
                                        placeholder="Enter email address"
                                        value={email}
                                        onChange={(e) => handleInviteChange(index, e.target.value)}
                                        className={cn(
                                            "w-full pl-12 pr-4 py-6 rounded-2xl bg-[#1A1B1E] placeholder:text-white/20 outline-none transition-all",
                                            "border border-transparent focus:border-[#E3C804]/50 focus:ring-0 text-white"
                                        )}
                                    />
                                </div>
                                {invites.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeInviteField(index)}
                                        className="p-3 text-white/20 hover:text-red-500 transition-colors"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>

                    <Button
                        type="button"
                        variant="outline"
                        onClick={addInviteField}
                        className="w-full border-dashed border-white/20 text-white/60 hover:text-white hover:border-white/40 bg-transparent py-6 rounded-2xl gap-2 hover:bg-white/5"
                    >
                        <Plus className="w-4 h-4" /> Add another
                    </Button>

                    <div className="pt-4 space-y-4">
                        <Button
                            type="submit"
                            className="w-full font-bold py-6 rounded-2xl bg-[#E3C804] text-black hover:bg-[#E3C804]/90 text-base"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? <Loader2 className="animate-spin mr-2" /> : (fromDashboard ? "Send Invites" : "Launch Moodoo")}
                        </Button>

                        {!fromDashboard && (
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => router.push("/dashboard")}
                                className="w-full text-white/40 hover:text-white hover:bg-transparent"
                                disabled={isSubmitting}
                            >
                                Skip this step
                            </Button>
                        )}
                    </div>
                </form>

                <div className="pt-8 relative px-4 text-center">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/10"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-[#121214] text-white/40 text-xs uppercase tracking-wider">OR</span>
                    </div>
                </div>

                <div className="bg-[#1A1B1E] rounded-xl p-4 flex items-center justify-between gap-4 mt-6 border border-white/5">
                    <div className="truncate text-sm text-white/60 font-mono">
                        https://join.moodoo.com/{currentWorkspace?.slug || "..."}
                    </div>
                    <Button variant="secondary" size="sm" className="shrink-0 gap-2 bg-white/10 hover:bg-white/20 text-white border-none">
                        <Link2 className="w-4 h-4" /> Copy
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function InvitePage() {
    return (
        <Suspense fallback={<div className="flex h-screen items-center justify-center bg-[#121214] text-white">Loading...</div>}>
            <InvitePageContent />
        </Suspense>
    );
}
