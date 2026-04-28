"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Settings, ChevronLeft, ChevronRight, Lock, Plus, MoreVertical, Search, SlidersHorizontal, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { moodService } from "@/services/mood";
import { useWorkspace } from "@/context/WorkspaceContext";

import { NavigationMenu } from "@/components/dashboard/NavigationMenu";
import { Menu } from "lucide-react";

export default function ProfilePage() {
    const { user, isAdmin } = useAuth();
    const { currentWorkspace } = useWorkspace();
    const router = useRouter();
    const [checkInCount, setCheckInCount] = useState(0);
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    // Real Data or Default
    const sharedCount = 0; // Feature coming soon
    const consumedCount = 0; // Feature coming soon
    // Reflections (Feature coming soon)
    const reflections: any[] = [];

    useEffect(() => {
        // ... (fetch stats)
        const fetchStats = async () => {
            if (currentWorkspace?.id) {
                try {
                    const res = await moodService.getMyMoodHistory(currentWorkspace.id, 100);
                    if (res.successfully && res.data) setCheckInCount(res.data.length);
                } catch (e) { console.error(e); }
            }
        };
        fetchStats();
    }, [currentWorkspace]);

    return (
        <div className="min-h-screen bg-[#121214] text-white flex justify-center">
            <NavigationMenu isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />

            <div className="w-full max-w-md bg-[#121214] flex flex-col min-h-screen relative shadow-2xl">
                {/* Header Nav */}
                <div className="absolute top-0 left-0 right-0 z-20 p-6 flex justify-between items-center">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full hover:bg-black/20 text-white">
                        <ChevronLeft className="w-6 h-6" />
                    </Button>
                    <span className="font-bold text-lg">Profile</span>
                    <div className="flex gap-2">
                        <Link href="/dashboard/settings/edit">
                            <Button variant="ghost" size="icon" className="rounded-full hover:bg-black/20 text-white">
                                <Settings className="w-6 h-6" />
                            </Button>
                        </Link>
                        <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(true)} className="rounded-full hover:bg-black/20 text-white">
                            <Menu className="w-6 h-6" />
                        </Button>
                    </div>
                </div>

                {/* Banner & Avatar Section */}
                <div className="relative">
                    {/* Yellow Banner */}
                    <div className="h-[240px] bg-[#E3C804] w-full relative overflow-hidden">
                        {/* Abstract circle decor */}
                        <div className="absolute -bottom-20 left-1/2 -translate-x-1/2 w-[120%] h-[100px] bg-[#121214] rounded-[100%] blur-sm opacity-20" />
                    </div>

                    {/* Avatar */}
                    <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2">
                        <div className="w-32 h-32 rounded-full border-4 border-[#121214] bg-white flex items-center justify-center overflow-hidden shadow-2xl relative">
                            {/* User Avatar Placeholder */}
                            <div className="w-full h-full bg-white flex items-end justify-center">
                                <div className="w-20 h-20 bg-[#E3C804]/20 rounded-t-full relative">
                                    <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-10 h-10 bg-[#E3C804] rounded-full" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* User Info */}
                <div className="mt-20 px-6 text-center mb-8">
                    <h1 className="text-2xl font-bold text-white mb-1">{user?.preferred_name || user?.name || "User"}</h1>
                    {user?.created_at && (
                        <p className="text-white/40 text-sm">
                            Joined {new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </p>
                    )}
                </div>

                {/* Stats Grid */}
                <div className="px-6 grid grid-cols-2 gap-3 mb-8">
                    {!isAdmin && (
                        <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5 flex flex-col items-center justify-center text-center">
                            <span className="text-xl font-bold text-white mb-1">{checkInCount}</span>
                            <span className="text-[10px] text-white/50 leading-tight">Mood<br />Check-ins</span>
                        </div>
                    )}
                    <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5 flex flex-col items-center justify-center text-center">
                        <span className="text-xl font-bold text-white mb-1">{sharedCount}</span>
                        <span className="text-[10px] text-white/50 leading-tight">Shared<br />Resources</span>
                    </div>
                    <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5 flex flex-col items-center justify-center text-center">
                        <span className="text-xl font-bold text-white mb-1">{consumedCount}</span>
                        <span className="text-[10px] text-white/50 leading-tight">Consumed<br />Resources</span>
                    </div>
                </div>

                {/* Reflections Section */}
                {!isAdmin && (
                    <div className="flex-1 px-6 pb-10">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-white text-lg">Your Reflections</h3>
                            <div className="flex gap-2">
                                <button className="p-1.5 rounded-full hover:bg-white/10 transition-colors">
                                    <ChevronLeft className="w-5 h-5 text-white/60" />
                                </button>
                                <button className="p-1.5 rounded-full hover:bg-white/10 transition-colors">
                                    <ChevronRight className="w-5 h-5 text-white" />
                                </button>
                            </div>
                        </div>

                        {/* Search Bar */}
                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                            <input
                                type="text"
                                placeholder="Search feelings"
                                className="w-full bg-[#1A1B1E] rounded-xl py-3 pl-10 pr-10 text-sm text-white placeholder:text-white/20 border border-white/5 focus:outline-none focus:ring-1 focus:ring-[#E3C804]/50"
                            />
                            <SlidersHorizontal className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 cursor-pointer hover:text-white/60" />
                        </div>

                        {/* Private Banner */}
                        <div className="bg-[#E3C804]/10 border border-[#E3C804]/20 rounded-xl p-3 flex items-center gap-2 mb-6">
                            <Lock className="w-3 h-3 text-[#E3C804]" />
                            <span className="text-xs text-[#E3C804]">Your reflections are private to you</span>
                        </div>

                        {/* Reflections List/Scroll */}
                        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
                            {reflections.map(ref => (
                                <div key={ref.id} className="min-w-[140px] bg-[#1A1B1E] rounded-2xl p-0 overflow-hidden group cursor-pointer border border-white/5 hover:border-[#E3C804]/50 transition-colors">
                                    <div className={`aspect-square ${ref.bg} relative p-4 bg-cover bg-center transition-transform group-hover:scale-105 duration-500`}>
                                        {/* Add Button Placeholder inside card as per design? Or simplistic view */}
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-8 h-8 bg-white/50 backdrop-blur-sm rounded-full flex items-center justify-center">
                                                <Plus className="w-4 h-4 text-black" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-3 bg-[#1A1B1E] relative">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <h4 className="font-bold text-white text-sm">{ref.title}</h4>
                                                <span className="text-[10px] text-white/40">{ref.subtitle}</span>
                                            </div>
                                            <button className="p-1 rounded-full hover:bg-white/10">
                                                <MoreVertical className="w-3 h-3 text-white/40" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
