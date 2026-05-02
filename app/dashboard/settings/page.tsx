"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import {
    Settings,
    ChevronLeft,
    ChevronRight,
    Lock,
    MoreVertical,
    Search,
    SlidersHorizontal,
    User,
    Briefcase,
    Clock,
    ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { userService } from "@/services/users";
import { workspaceService } from "@/services/workspace";
import { reflectionService } from "@/services/reflections";
import { ReflectionResponse, UpdateWorkspaceRequest } from "@/types/api";
import { useWorkspace } from "@/context/WorkspaceContext";
import { FLAGS } from "@/lib/feature-flags";

const REFLECTIONS_PER_PAGE = 20;

export default function ProfilePage() {
    const { user, isAdmin } = useAuth();
    const { currentWorkspace, setCurrentWorkspace } = useWorkspace();
    const router = useRouter();
    const [checkInCount, setCheckInCount] = useState(0);
    const [sharedCount, setSharedCount] = useState(0);
    const [consumedCount, setConsumedCount] = useState(0);

    // Reflections state
    const [reflections, setReflections] = useState<ReflectionResponse[]>([]);
    const [reflectionsTotal, setReflectionsTotal] = useState(0);
    const [reflectionsOffset, setReflectionsOffset] = useState(0);
    const [reflectionsQuery, setReflectionsQuery] = useState('');
    const [reflectionsLoading, setReflectionsLoading] = useState(false);

    // Admin workspace form
    const [workspaceName, setWorkspaceName] = useState(currentWorkspace?.name ?? '');
    const [employeeRange, setEmployeeRange] = useState(currentWorkspace?.employee_range ?? '10 - 50');
    const [isSavingWorkspace, setIsSavingWorkspace] = useState(false);
    const [workspaceSavedOk, setWorkspaceSavedOk] = useState(false);
    const [workspaceSaveError, setWorkspaceSaveError] = useState('');

    useEffect(() => {
        if (currentWorkspace) {
            setWorkspaceName(currentWorkspace.name ?? '');
            setEmployeeRange(currentWorkspace.employee_range ?? '10 - 50');
        }
    }, [currentWorkspace?.id]);

    const isWorkspaceDirty =
        workspaceName.trim() !== (currentWorkspace?.name ?? '') ||
        employeeRange !== (currentWorkspace?.employee_range ?? '10 - 50');

    const handleSaveWorkspace = async () => {
        if (!currentWorkspace?.id || !isWorkspaceDirty) return;
        setIsSavingWorkspace(true);
        setWorkspaceSaveError('');
        try {
            const payload: UpdateWorkspaceRequest = {};
            if (workspaceName.trim() !== currentWorkspace.name) payload.name = workspaceName.trim();
            if (employeeRange !== currentWorkspace.employee_range) payload.employee_range = employeeRange;
            const res = await workspaceService.updateWorkspace(currentWorkspace.id, payload);
            if (res.successfully && res.data) {
                setCurrentWorkspace({ ...currentWorkspace, ...res.data });
                setWorkspaceSavedOk(true);
                setTimeout(() => setWorkspaceSavedOk(false), 2500);
            }
        } catch (err) {
            setWorkspaceSaveError('Failed to save. Please try again.');
            console.error(err);
        } finally {
            setIsSavingWorkspace(false);
        }
    };

    // Admin local-time clock
    const [localTime, setLocalTime] = useState(() =>
        new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
    );
    useEffect(() => {
        const t = setInterval(
            () =>
                setLocalTime(
                    new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
                ),
            60000
        );
        return () => clearInterval(t);
    }, []);

    useEffect(() => {
        if (!currentWorkspace?.id) return;
        userService.getUserStats(currentWorkspace.id)
            .then(res => {
                if (res.successfully && res.data) {
                    setCheckInCount(res.data.checkin_count);
                    setSharedCount(res.data.shared_resource_count);
                    setConsumedCount(res.data.consumed_resource_count);
                }
            })
            .catch(err => console.error('Failed to load user stats', err));
    }, [currentWorkspace?.id]);

    useEffect(() => {
        if (!currentWorkspace?.id) return;
        setReflectionsLoading(true);
        reflectionService.list(currentWorkspace.id, {
            limit: REFLECTIONS_PER_PAGE,
            offset: reflectionsOffset,
            q: reflectionsQuery || undefined,
        })
            .then(res => {
                if (res.successfully && res.data) {
                    setReflections(res.data.reflections);
                    setReflectionsTotal(res.data.total);
                }
            })
            .catch(err => console.error('Failed to load reflections', err))
            .finally(() => setReflectionsLoading(false));
    }, [currentWorkspace?.id, reflectionsOffset, reflectionsQuery]);

    const handleDeleteReflection = async (id: string) => {
        try {
            await reflectionService.delete(id);
            setReflections(prev => prev.filter(r => r.id !== id));
            setReflectionsTotal(prev => prev - 1);
        } catch (err) {
            console.error('Failed to delete reflection', err);
        }
    };

    const hasPrevPage = reflectionsOffset > 0;
    const hasNextPage = reflectionsOffset + REFLECTIONS_PER_PAGE < reflectionsTotal;

    // ─── Admin View ───────────────────────────────────────────────────────────
    if (isAdmin) {
        return (
            <div className="min-h-screen bg-black text-white flex flex-col">
                {/* Header */}
                <div className="px-4 pt-6 pb-3 flex justify-between items-center">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.back()}
                        className="rounded-full hover:bg-white/10 text-white"
                    >
                        <ChevronLeft className="w-6 h-6" />
                    </Button>
                    <span className="font-bold text-base">Profile Information</span>
                    <Link href="/dashboard/settings/workspace">
                        <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/10 text-white">
                            <Settings className="w-6 h-6" />
                        </Button>
                    </Link>
                </div>

                {/* Full-width Yellow Banner with Person Silhouette */}
                <div className="w-full bg-[#E3C804] flex items-center justify-center" style={{ height: "220px" }}>
                    {user?.avatar_url ? (
                        <img
                            src={user.avatar_url}
                            alt="Avatar"
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <User className="w-28 h-28 text-white opacity-80" />
                    )}
                </div>

                {/* Admin Name + Local Time */}
                <div className="px-6 pt-5 pb-4">
                    <h1 className="text-2xl font-black text-white">
                        {user?.preferred_name || user?.name || "Admin"}
                    </h1>
                    <div className="flex items-center gap-1.5 mt-1">
                        <Clock className="w-3 h-3 text-white/40" />
                        <span className="text-sm text-white/40">{localTime} Local Time</span>
                    </div>
                </div>

                {/* Invite Stats Grid */}
                <div className="px-6 grid grid-cols-3 gap-3 mb-8">
                    <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5 flex flex-col items-start justify-center">
                        <span className="text-xl font-bold text-white mb-1">
                            {currentWorkspace?.stats?.total_members ?? 0}
                        </span>
                        <span className="text-[10px] text-white/50 leading-tight">
                            Invites{"\n"}Sent
                        </span>
                    </div>
                    <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5 flex flex-col items-start justify-center">
                        <span className="text-xl font-bold text-white mb-1">
                            {currentWorkspace?.stats?.accepted_members ?? 0}
                        </span>
                        <span className="text-[10px] text-white/50 leading-tight">
                            Invites{"\n"}Accepted
                        </span>
                    </div>
                    <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5 flex flex-col items-start justify-center">
                        <span className="text-xl font-bold text-white mb-1">
                            {currentWorkspace?.stats?.pending_members ?? 0}
                        </span>
                        <span className="text-[10px] text-white/50 leading-tight">
                            Invites{"\n"}Pending
                        </span>
                    </div>
                </div>

                {/* Workspace Form */}
                {FLAGS.workspaceUpdate && (
                <div className="px-6 space-y-5 pb-10">
                    {/* Name of Workspace */}
                    <div>
                        <label className="block text-xs text-white/60 uppercase tracking-widest mb-2">
                            Name of Workspace
                        </label>
                        <div className="relative">
                            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                            <input
                                type="text"
                                value={workspaceName}
                                onChange={e => setWorkspaceName(e.target.value)}
                                className="w-full bg-[#1A1B1E] border border-white/5 rounded-xl h-12 pl-10 pr-4 text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#E3C804]/50"
                            />
                        </div>
                    </div>

                    {/* Number of Employees */}
                    <div>
                        <label className="block text-xs text-white/60 uppercase tracking-widest mb-2">
                            Number of Employees
                        </label>
                        <div className="relative">
                            <select
                                value={employeeRange}
                                onChange={e => setEmployeeRange(e.target.value)}
                                className="w-full bg-[#1A1B1E] border border-white/5 rounded-xl h-12 px-4 text-white text-sm appearance-none focus:outline-none cursor-pointer"
                            >
                                <option value="1 - 10">1 - 10</option>
                                <option value="10 - 50">10 - 50</option>
                                <option value="50 - 100">50 - 100</option>
                                <option value="100 - 500">100 - 500</option>
                                <option value="500+">500+</option>
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
                        </div>
                    </div>

                    {workspaceSaveError && (
                        <p className="text-xs text-red-400">{workspaceSaveError}</p>
                    )}

                    <button
                        onClick={handleSaveWorkspace}
                        disabled={!isWorkspaceDirty || isSavingWorkspace}
                        className={`w-full h-14 rounded-2xl font-bold text-sm transition-all ${
                            isWorkspaceDirty && !isSavingWorkspace
                                ? workspaceSavedOk
                                    ? "bg-green-500/20 text-green-400"
                                    : "bg-[#E3C804] text-black"
                                : "bg-[#2A2B2E] text-white/30 cursor-not-allowed"
                        }`}
                    >
                        {isSavingWorkspace ? "Saving..." : workspaceSavedOk ? "Saved ✓" : "Save Update"}
                    </button>
                </div>
                )}
            </div>
        );
    }

    // ─── Regular User View ────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-black text-white flex flex-col">
            {/* Header Nav */}
            <div className="px-4 pt-6 pb-3 flex justify-between items-center">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full hover:bg-white/10 text-white">
                    <ChevronLeft className="w-6 h-6" />
                </Button>
                <span className="font-bold text-base">Workspace Information</span>
                <Link href="/dashboard/settings/edit">
                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-white/10 text-white">
                        <Settings className="w-6 h-6" />
                    </Button>
                </Link>
            </div>

            {/* Full-width Yellow Banner with Person Silhouette */}
            <div className="w-full bg-[#E3C804] flex items-center justify-center" style={{ height: "220px" }}>
                {user?.avatar_url ? (
                    <img
                        src={user.avatar_url}
                        alt="Avatar"
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <User className="w-28 h-28 text-white opacity-80" />
                )}
            </div>

            {/* User Info */}
            <div className="px-6 pt-5 pb-6">
                <h1 className="text-2xl font-black text-white mb-1">{user?.preferred_name || user?.name || "User"}</h1>
                {user?.created_at && (
                    <p className="text-white/40 text-sm">
                        Joined {new Date(user.created_at).toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                    </p>
                )}
            </div>

            {/* Stats Grid — always 3 columns */}
            <div className="px-6 grid grid-cols-3 gap-3 mb-8">
                <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5 flex flex-col items-start justify-center">
                    <span className="text-xl font-bold text-white mb-1">{checkInCount}</span>
                    <span className="text-[10px] text-white/50 leading-tight">Mood<br />Check-ins</span>
                </div>
                <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5 flex flex-col items-start justify-center">
                    <span className="text-xl font-bold text-white mb-1">{sharedCount}</span>
                    <span className="text-[10px] text-white/50 leading-tight">Shared<br />Resources</span>
                </div>
                <div className="bg-[#1A1B1E] rounded-2xl p-4 border border-white/5 flex flex-col items-start justify-center">
                    <span className="text-xl font-bold text-white mb-1">{consumedCount}</span>
                    <span className="text-[10px] text-white/50 leading-tight">Consumed<br />Resources</span>
                </div>
            </div>

            {/* Reflections Section */}
            {FLAGS.reflections && (
            <div className="flex-1 px-6 pb-10">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-white text-lg">Your Reflections</h3>
                    <div className="flex gap-1">
                        <button
                            onClick={() => setReflectionsOffset(o => o - REFLECTIONS_PER_PAGE)}
                            disabled={!hasPrevPage}
                            className="p-1.5 rounded-full border border-white/10 hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ChevronLeft className="w-4 h-4 text-white/60" />
                        </button>
                        <button
                            onClick={() => setReflectionsOffset(o => o + REFLECTIONS_PER_PAGE)}
                            disabled={!hasNextPage}
                            className="p-1.5 rounded-full border border-white/10 hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                            <ChevronRight className="w-4 h-4 text-white" />
                        </button>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input
                        type="text"
                        value={reflectionsQuery}
                        onChange={e => { setReflectionsQuery(e.target.value); setReflectionsOffset(0); }}
                        placeholder="Search reflections"
                        className="w-full bg-[#1A1B1E] rounded-xl py-3 pl-10 pr-10 text-sm text-white placeholder:text-white/20 border border-white/5 focus:outline-none focus:ring-1 focus:ring-[#E3C804]/50"
                    />
                    <SlidersHorizontal className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 cursor-pointer hover:text-white/60" />
                </div>

                {/* Private Banner */}
                <div className="bg-[#E3C804]/10 border border-[#E3C804]/20 rounded-xl p-3 flex items-center gap-2 mb-6">
                    <Lock className="w-3 h-3 text-[#E3C804]" />
                    <span className="text-xs text-[#E3C804]">Your reflections are private to you</span>
                </div>

                {/* Reflections Horizontal Scroll */}
                {reflectionsLoading ? (
                    <div className="flex items-center justify-center py-10">
                        <div className="w-5 h-5 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
                    </div>
                ) : reflections.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                        <span className="text-white/30 text-sm">
                            {reflectionsQuery ? "No reflections match your search" : "No reflections yet"}
                        </span>
                    </div>
                ) : (
                    <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
                        {reflections.map(ref => (
                            <div key={ref.id} className="min-w-[140px] bg-[#1A1B1E] rounded-2xl overflow-hidden group cursor-pointer border border-white/5 hover:border-[#E3C804]/50 transition-colors">
                                <div className="aspect-square bg-[#2A2B2E] relative">
                                    <div className="absolute inset-0 flex items-center justify-center p-3">
                                        <p className="text-white/60 text-[11px] leading-relaxed line-clamp-4 text-center">{ref.body}</p>
                                    </div>
                                </div>
                                <div className="p-3 bg-[#1A1B1E]">
                                    <div className="flex justify-between items-start">
                                        <div className="min-w-0 flex-1">
                                            <h4 className="font-bold text-white text-sm truncate">
                                                {ref.mood_snapshot?.mood_name ?? "Reflection"}
                                            </h4>
                                            <span className="text-[10px] text-white/40">
                                                {new Date(ref.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteReflection(ref.id)}
                                            className="p-1 rounded-full hover:bg-white/10 shrink-0"
                                        >
                                            <MoreVertical className="w-3 h-3 text-white/40" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            )}
        </div>
    );
}
