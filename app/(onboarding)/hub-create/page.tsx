"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BriefcaseBusiness, Loader2, AlertCircle } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { workspaceService } from "@/services/workspace";
import { cn } from "@/lib/utils";

export default function HubCreatePage() {
    const router = useRouter();
    const { createWorkspace } = useWorkspace();
    const [hubName, setHubName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!hubName.trim()) return;
        setIsLoading(true);
        setError(null);

        const slug = hubName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

        try {
            const success = await createWorkspace({
                name: hubName,
                slug: slug || `slug-${Date.now()}`
            });

            if (success) {
                const pendingInvitesStr = localStorage.getItem("pendingInvites");
                if (pendingInvitesStr) {
                    try {
                        const emails = JSON.parse(pendingInvitesStr);
                        if (emails.length > 0) {
                            const wsRes = await workspaceService.listWorkspaces();
                            if (wsRes.successfully && wsRes.data && wsRes.data.length > 0) {
                                const newWs = wsRes.data.find((w: any) => w.name === hubName) || wsRes.data[0];
                                if (newWs?.id) {
                                    await workspaceService.inviteMembers(newWs.id, { emails });
                                }
                            }
                        }
                    } catch (inviteErr) {
                        console.error("Failed to process pending invites", inviteErr);
                    } finally {
                        localStorage.removeItem("pendingInvites");
                    }
                }
                router.push("/invite");
            } else {
                setError("A workspace with this name may already exist. Try a different name.");
            }
        } catch (err: any) {
            const status: number = err?.response?.status ?? 0;
            const msg: string = (
                err?.response?.data?.message ||
                err?.response?.data?.error ||
                err?.message ||
                ""
            ).toLowerCase();

            const isDuplicate =
                status === 409 ||
                msg.includes("already exist") ||
                msg.includes("duplicate") ||
                msg.includes("unique") ||
                msg.includes("slug") ||
                msg.includes("conflict");

            if (isDuplicate) {
                setError("A workspace with this name already exists. Try a different name.");
            } else if (status === 500) {
                // Backend returns 500 for constraint violations — most likely a duplicate
                setError("This workspace name or URL is already taken. Try a different name.");
            } else {
                setError("Something went wrong. Please try again.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    const hasInput = hubName.trim().length > 0;

    return (
        <div className="flex h-dvh flex-col bg-[#121212] text-white overflow-hidden">

            {/* Header */}
            <div className="h-[72px] flex items-center justify-between px-4 border-b border-[#383838] shrink-0">
                <button onClick={() => router.push("/welcome")} className="w-10 h-10 flex items-center justify-center rounded-lg">
                    <ArrowLeft className="w-4 h-4 text-white" />
                </button>
                <span className="text-[16px] font-bold text-white tracking-[-0.02em]">
                    Workspace Information
                </span>
                <div className="w-10" />
            </div>

            {/* Content */}
            <div className="flex flex-col px-4 w-full">

                {/* Step indicator */}
                <p className="text-center text-[14px] font-semibold text-white/60 tracking-[-0.02em] mt-6">
                    Step 1 of 5
                </p>

                {/* Title */}
                <h2 className="text-center text-[24px] font-semibold text-white tracking-[-0.02em] leading-[33px] mt-4 px-2">
                    What do you want to call your mood workspace?
                </h2>

                {/* Description */}
                <p className="text-center text-[12px] font-normal text-white/80 tracking-[-0.02em] leading-[16px] mt-3 px-2">
                    Choose a name your team will instantly recognize, like your company or group name
                </p>

                {/* Input */}
                <div className="mt-10 space-y-1.5">
                    <label
                        htmlFor="hubName"
                        className="block text-sm font-medium text-white/90 tracking-tight"
                    >
                        Name of Workspace
                    </label>

                    <div className={cn(
                        "group flex items-center h-14 rounded-2xl px-4 gap-3 bg-[#1F1F1F] transition-all",
                        error
                            ? "border border-red-500/60"
                            : "border border-[#2A2A2A] focus-within:border-[#E3C804] focus-within:ring-2 focus-within:ring-[#E3C804]/20"
                    )}>

                        <BriefcaseBusiness className="w-[22px] h-[22px] text-[#6B6B6B] shrink-0" />

                        <input
                            id="hubName"
                            type="text"
                            placeholder="E.g. Idealoft Studio or Idealoft Group"
                            value={hubName}
                            onChange={(e) => { setHubName(e.target.value); setError(null); }}
                            className="flex-1 bg-transparent outline-none border-none text-[15px] text-white placeholder:text-[#676666]"
                        />
                    </div>

                    {error && (
                        <div className="flex items-start gap-2 mt-2 px-1">
                            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                            <p className="text-[13px] text-red-400 leading-[18px]">{error}</p>
                        </div>
                    )}
                </div>

                {/* Button */}
                <Button
                    type="button"
                    onClick={handleSubmit as any}
                    disabled={!hasInput || isLoading}
                    className={cn(
                        "w-full h-[56px] mt-10 rounded-2xl text-[18px] font-bold tracking-[-0.02em] transition-all active:scale-[0.98]",
                        hasInput
                            ? "bg-[#E3C804] text-[#121212] hover:bg-[#E3C804]/90"
                            : "bg-[rgba(227,200,4,0.24)] text-black/50 cursor-not-allowed"
                    )}
                >
                    {isLoading ? <Loader2 className="animate-spin" /> : "Next"}
                </Button>

            </div>
        </div>
    );
}
