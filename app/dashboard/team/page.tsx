"use client";

import { useEffect, useState } from "react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { workspaceService } from "@/services/workspace";
import { moodService } from "@/services/mood";
import { MemberResponse, MoodAnalysis } from "@/types/api";
import { TeamMoodSection } from "@/components/dashboard/TeamMoodSection";
import { Loader2, Plus, Users, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/navigation";

import { NavigationMenu } from "@/components/dashboard/NavigationMenu";
import { Menu } from "lucide-react";

export default function TeamPage() {
    const { currentWorkspace } = useWorkspace();
    const { user, isAdmin } = useAuth();
    const router = useRouter();
    const [members, setMembers] = useState<MemberResponse[]>([]);
    // Mood State
    const [teamMood, setTeamMood] = useState<MoodAnalysis | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Redirect non-admins away from admin-only page
    useEffect(() => {
        if (!isAdmin) {
            router.replace("/dashboard");
        }
    }, [isAdmin, router]);

    useEffect(() => {
        if (currentWorkspace?.id && isAdmin) {
            loadData(currentWorkspace.id);
        }
    }, [currentWorkspace, isAdmin]);

    const loadData = async (workspaceId: string) => {
        // ... (existing loadData logic)
        setIsLoading(true);
        try {
            const [membersRes, moodRes] = await Promise.all([
                workspaceService.listMembers(workspaceId),
                moodService.getWeeklyAnalysis(workspaceId)
            ]);
            if (membersRes.successfully && membersRes.data) setMembers(membersRes.data);
            if (moodRes.successfully && moodRes.data) setTeamMood(moodRes.data);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    const handleRemoveMember = async (memberId: string) => {
        if (!currentWorkspace?.id) return;
        try {
            await workspaceService.removeMember(currentWorkspace.id, memberId);
            loadData(currentWorkspace.id);
        } catch (error) {
            console.error("Failed to remove member", error);
            alert("Failed to remove member");
        }
    };

    const getMemberMood = (memberId: string) => {
        return teamMood?.member_moods?.find(m => m.user_id === memberId);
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
                <div className="flex items-center justify-between mb-2 px-2">
                    <h1 className="text-2xl font-bold">Team Members</h1>
                    {isAdmin && (
                        <Button size="sm" onClick={() => router.push("/invite?from=dashboard")}>
                            <Plus className="w-4 h-4 mr-2" />
                            Invite
                        </Button>
                    )}
                </div>
            </div>

            <div className="space-y-6">
                {/* Team Mood Summary Section */}
                <div className="bg-card rounded-3xl border border-border shadow-sm overflow-hidden">
                    <TeamMoodSection data={teamMood} totalMembers={members.length} />
                </div>

                {/* Member List */}
                <div className="bg-card rounded-3xl border border-border shadow-sm overflow-hidden">
                    {isLoading ? (
                        <div className="p-8 flex justify-center">
                            <Loader2 className="animate-spin text-primary" />
                        </div>
                    ) : members.length === 0 ? (
                        <div className="p-8 text-center text-foreground/40">
                            <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
                            <p>No members found</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-border">
                            {members.map((member) => {
                                const mood = getMemberMood(member.id);
                                return (
                                    <div key={member.id} className="p-4 flex items-center justify-between hover:bg-foreground/5 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="relative">
                                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                                                    {member.avatar_url ? (
                                                        <Image
                                                            src={member.avatar_url}
                                                            alt={member.name || "User"}
                                                            width={40}
                                                            height={40}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="text-primary font-bold">
                                                            {(member.name || member.email || "U")[0].toUpperCase()}
                                                        </span>
                                                    )}
                                                </div>
                                                {/* Mood Indicator Badge */}
                                                {mood && (
                                                    <div
                                                        className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-background flex items-center justify-center"
                                                        style={{ backgroundColor: mood.average_y! > 5 ? '#E3C804' : '#304767' }} // Yellow if high pleasantness, Dark Blue if low
                                                        title={`Mood: ${mood.mood_name || 'Unknown'}`}
                                                    >
                                                        {mood.average_y! > 5 ? (
                                                            <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                                                        ) : (
                                                            <div className="w-1.5 h-1.5 rounded-full bg-white/50" />
                                                        )}
                                                    </div>
                                                )}
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <div className="font-medium text-sm">
                                                        {member.name}
                                                        {member.id === user?.id && <span className="ml-2 text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full">You</span>}
                                                    </div>
                                                    {mood && (
                                                        <span className="text-[10px] text-foreground/50 bg-foreground/5 px-2 py-0.5 rounded-full uppercase tracking-wide font-bold">
                                                            {mood.mood_name || "Neutral"}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-xs text-foreground/60">{member.email}</div>
                                            </div>
                                        </div>

                                        {currentWorkspace?.role === "admin" && member.id !== user?.id && (
                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="text-destructive/60 hover:text-destructive hover:bg-destructive/10">
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Remove member?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Are you sure you want to remove {member.name} from the workspace? This action cannot be undone.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction
                                                            onClick={() => handleRemoveMember(member.id!)}
                                                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                        >
                                                            Remove
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
