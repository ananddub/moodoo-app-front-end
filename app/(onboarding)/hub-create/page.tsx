"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, BriefcaseBusiness, Loader2 } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { workspaceService } from "@/services/workspace";
import { cn } from "@/lib/utils";

export default function HubCreatePage() {
    const router = useRouter();
    const { createWorkspace, workspaces, isLoading: isWorkspaceLoading } = useWorkspace();
    const [hubName, setHubName] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        // If they already have a workspace, just go to invite or pricing
        if (!isWorkspaceLoading && workspaces.length > 0) {
            router.push("/pricing");
        }
    }, [workspaces, isWorkspaceLoading, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        const slug = hubName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

        try {
            const success = await createWorkspace({
                name: hubName,
                slug: slug || `slug-${Date.now()}`
            });

            if (success) {
                // Check for pending invites from the previous step
                const pendingInvitesStr = localStorage.getItem("pendingInvites");
                if (pendingInvitesStr) {
                    try {
                        const emails = JSON.parse(pendingInvitesStr);
                        if (emails.length > 0) {
                            // Fetch the newly created workspace to get its ID
                            const wsRes = await workspaceService.listWorkspaces();
                            if (wsRes.successfully && wsRes.data && wsRes.data.length > 0) {
                                // Find the one we just created (simplest is the first one or by slug)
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
                router.push("/pricing");
            } else {
                alert("Failed to create hub");
            }
        } catch (error) {
            console.error("Failed to create hub", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen flex-col p-6 bg-[#121214] text-white">
            {/* Header */}
            <div className="mt-8 flex justify-between items-center">
                <Link href="/invite">
                    <ArrowLeft className="w-6 h-6 cursor-pointer text-white/60 hover:text-white" />
                </Link>
                <span className="text-sm font-medium text-white/40">Step 4 of 6</span>
                <div className="w-6" />
            </div>

            <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
                <div className="mb-10 text-center">
                    <h2 className="text-2xl font-bold mb-2">What do you want to call your mood Hub?</h2>
                    <p className="text-white/60 text-sm">
                        Choose a name your team will instantly recognize.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-2">
                        <label htmlFor="hubName" className="block text-sm font-medium text-white/60 pl-1">
                            Name of Hub
                        </label>
                        <div className="relative group">
                            <BriefcaseBusiness className={cn(
                                "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors",
                                "text-white/40 group-focus-within:text-[#E3C804]"
                            )} />
                            <Input
                                id="hubName"
                                type="text"
                                placeholder="e.g. Idealoft Studio"
                                required
                                value={hubName}
                                onChange={(e) => setHubName(e.target.value)}
                                className={cn(
                                    "w-full pl-12 pr-10 py-6 rounded-2xl bg-[#1A1B1E] placeholder:text-white/20 outline-none transition-all",
                                    "border border-transparent focus:border-[#E3C804]/50 focus:ring-0 text-white"
                                )}
                            />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        className="w-full font-bold py-6 rounded-2xl bg-[#E3C804] text-black hover:bg-[#E3C804]/90 text-base"
                        disabled={isLoading}
                    >
                        {isLoading ? <Loader2 className="animate-spin mr-2" /> : "Next"}
                    </Button>
                </form>
            </div>
        </div>
    );
}
