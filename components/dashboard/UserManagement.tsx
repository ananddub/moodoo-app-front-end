"use client";

import React, { useEffect, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MoreVertical, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { workspaceService } from "@/services/workspace";
import { MemberResponse } from "@/types/api";

interface UserManagementProps {
    workspaceId: string;
}

export function UserManagement({ workspaceId }: UserManagementProps) {
    const [members, setMembers] = useState<MemberResponse[]>([]);
    const [emailInput, setEmailInput] = useState("");
    const [isInviting, setIsInviting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadMembers();
    }, [workspaceId]);

    const loadMembers = async () => {
        setIsLoading(true);
        try {
            const res = await workspaceService.listMembers(workspaceId);
            if (res.successfully && res.data) {
                setMembers(res.data);
            }
        } catch (error) {
            console.error("Failed to load members", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleInvite = async () => {
        if (!emailInput.trim()) return;

        const emails = emailInput.split(",").map(e => e.trim()).filter(Boolean);
        if (emails.length === 0) return;

        setIsInviting(true);
        try {
            await workspaceService.inviteMembers(workspaceId, { emails });
            setEmailInput("");
            loadMembers(); // Refresh member list
        } catch (error) {
            console.error("Failed to invite members", error);
        } finally {
            setIsInviting(false);
        }
    };

    const handleRemoveMember = async (userId: string) => {
        try {
            await workspaceService.removeMember(workspaceId, userId);
            loadMembers();
        } catch (error) {
            console.error("Failed to remove member", error);
        }
    };

    // Get initials for avatar
    const getInitials = (name?: string, email?: string) => {
        if (name) return name.charAt(0).toUpperCase();
        if (email) return email.charAt(0).toUpperCase();
        return "U";
    };

    // Random avatar colors
    const AVATAR_COLORS = ["#E3C804", "#F04438", "#4CAF50", "#2196F3", "#9C27B0", "#FF9800"];
    const getAvatarColor = (index: number) => AVATAR_COLORS[index % AVATAR_COLORS.length];

    return (
        <div className="w-full">
            <Accordion type="single" collapsible>
                <AccordionItem value="user-management" className="border-none">
                    <AccordionTrigger className="px-5 py-4 hover:no-underline group bg-[#111A22] rounded-2xl border border-[#2A4A5A]/40 data-[state=open]:rounded-b-none transition-all">
                        <div className="flex items-center justify-between w-full pr-2">
                            <span className="font-bold text-sm text-white">User Management</span>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-5 pb-5 pt-4 bg-[#111A22] rounded-b-2xl border-x border-b border-[#2A4A5A]/40">

                        {/* Invite Input */}
                        <div className="flex gap-2 mb-2">
                            <Input
                                value={emailInput}
                                onChange={(e) => setEmailInput(e.target.value)}
                                placeholder="Add emails"
                                className="flex-1 bg-[#1A2530] border-[#2A4A5A]/30 text-white text-sm h-10 rounded-xl placeholder:text-white/30 focus:ring-[#E3C804]/30 focus:border-[#E3C804]/50"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") handleInvite();
                                }}
                            />
                            <Button
                                onClick={handleInvite}
                                disabled={isInviting || !emailInput.trim()}
                                className="bg-[#2A5A3A] hover:bg-[#3A6A4A] text-white font-semibold text-sm px-5 h-10 rounded-xl transition-colors disabled:opacity-40"
                            >
                                {isInviting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Invite"}
                            </Button>
                        </div>
                        <p className="text-[10px] text-white/25 mb-4">seperate with commas for multiple invites</p>

                        {/* Members List */}
                        {isLoading ? (
                            <div className="flex justify-center py-6">
                                <Loader2 className="w-5 h-5 animate-spin text-white/30" />
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {members.map((member, index) => (
                                    <div
                                        key={member.id}
                                        className="flex items-center justify-between p-3 rounded-xl hover:bg-white/[0.02] transition-colors"
                                    >
                                        <div className="flex items-center gap-3">
                                            {/* Avatar */}
                                            <div
                                                className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                                                style={{ backgroundColor: getAvatarColor(index), color: "#000" }}
                                            >
                                                {getInitials(member.name, member.email)}
                                            </div>
                                            {/* Info */}
                                            <div>
                                                <div className="text-sm font-semibold text-white leading-tight">
                                                    {member.name || member.preferred_name || "Unnamed"}
                                                </div>
                                                <div className="text-[11px] text-white/40">
                                                    {member.email}
                                                </div>
                                            </div>
                                        </div>
                                        {/* Actions */}
                                        <button
                                            onClick={() => handleRemoveMember(member.id)}
                                            className="text-white/20 hover:text-white/50 transition-colors p-1"
                                        >
                                            <MoreVertical className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                                {members.length === 0 && (
                                    <div className="text-center py-6 text-white/30 text-sm">
                                        No members yet. Invite someone!
                                    </div>
                                )}
                            </div>
                        )}

                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
