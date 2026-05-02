"use client";

import { ChevronLeft, ChevronRight, Briefcase, Users, Bell, LifeBuoy, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useAuth } from "@/context/AuthContext";
import { FLAGS } from "@/lib/feature-flags";

export default function WorkspaceSettingsPage() {
    const router = useRouter();
    const { currentWorkspace } = useWorkspace();
    const { isAdmin } = useAuth();

    return (
        <div className="min-h-screen bg-black text-white flex flex-col">
            {/* Header */}
            <div className="px-4 pt-6 pb-3 flex items-center border-b border-white/5">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => router.back()}
                    className="rounded-full hover:bg-white/10 text-white"
                >
                    <ChevronLeft className="w-6 h-6" />
                </Button>
                <span className="font-bold text-base mx-auto">Workspace Information</span>
                <div className="w-10" />
            </div>

            {/* Workspace Info Card */}
            <div className="px-4 pt-6">
                <div className="bg-[#1A1B1E] rounded-2xl p-5 border border-white/5">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-[#E3C804]/10 border border-[#E3C804]/20 flex items-center justify-center">
                                <Briefcase className="w-5 h-5 text-[#E3C804]" />
                            </div>
                            <div>
                                <h2 className="font-bold text-white text-base">
                                    {currentWorkspace?.name ?? "Workspace"}
                                </h2>
                                {currentWorkspace?.slug && (
                                    <p className="text-xs text-white/40">@{currentWorkspace.slug}</p>
                                )}
                            </div>
                        </div>
                        {isAdmin && (
                            <Link href="/dashboard/settings">
                                <button className="p-2 rounded-full hover:bg-white/10 transition-colors">
                                    <Pencil className="w-4 h-4 text-white/50" />
                                </button>
                            </Link>
                        )}
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/5">
                        <div className="flex flex-col">
                            <span className="text-base font-bold text-white">
                                {currentWorkspace?.stats?.total_members ?? 0}
                            </span>
                            <span className="text-[10px] text-white/40 uppercase tracking-wider">Members</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-base font-bold text-white">
                                {currentWorkspace?.stats?.accepted_members ?? 0}
                            </span>
                            <span className="text-[10px] text-white/40 uppercase tracking-wider">Active</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-base font-bold text-white">
                                {currentWorkspace?.employee_range ?? "—"}
                            </span>
                            <span className="text-[10px] text-white/40 uppercase tracking-wider">Size</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Menu Items */}
            <div className="px-4 pt-6 space-y-3">
                <Link href="/dashboard/settings/edit">
                    <MenuRow icon={<Pencil className="w-5 h-5 text-white/60" />} label="Edit Profile" />
                </Link>

                <Link href="/dashboard/team">
                    <MenuRow icon={<Users className="w-5 h-5 text-white/60" />} label="Team Members" />
                </Link>

                <Link href="/dashboard/notifications">
                    <MenuRow icon={<Bell className="w-5 h-5 text-white/60" />} label="Notifications" />
                </Link>

                {FLAGS.support && (
                    <Link href="/dashboard/support">
                        <MenuRow icon={<LifeBuoy className="w-5 h-5 text-white/60" />} label="Help & Support" />
                    </Link>
                )}
            </div>
        </div>
    );
}

function MenuRow({ icon, label }: { icon: React.ReactNode; label: string }) {
    return (
        <div className="bg-[#1A1B1E] rounded-2xl px-5 py-4 flex items-center justify-between border border-white/5 hover:border-white/10 transition-colors cursor-pointer">
            <div className="flex items-center gap-3">
                {icon}
                <span className="text-white font-medium text-sm">{label}</span>
            </div>
            <ChevronRight className="w-5 h-5 text-white/30" />
        </div>
    );
}
