"use client";

import React, { useState } from "react";
import { X, LogOut, ChevronRight, Home, BarChart3, Users, Smile, User, Bell, HelpCircle, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePathname } from "next/navigation";
import { FLAGS } from "@/lib/feature-flags";

interface NavigationMenuProps {
    isOpen: boolean;
    onClose: () => void;
}

export function NavigationMenu({ isOpen, onClose }: NavigationMenuProps) {
    const { user, logout, isAdmin } = useAuth();
    const pathname = usePathname();
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

    if (!isOpen) return null;

    const handleLogout = async () => {
        await logout();
        onClose();
    };

    const adminItems = [
        { icon: Home, label: "Overview", href: "/dashboard" },
        ...(FLAGS.team ? [{ icon: Users, label: "Team Hub", href: "/dashboard/team" }] : []),
        ...(FLAGS.analytics ? [{ icon: BarChart3, label: "Analytics", href: "/dashboard/analytics" }] : []),
        { icon: Settings, label: "Settings", href: "/dashboard/settings" },
        { icon: Smile, label: "Profile", href: "/dashboard/settings" },
        ...(FLAGS.notifications ? [{ icon: Bell, label: "Notification", href: "/dashboard/notifications" }] : []),
        ...(FLAGS.support ? [{ icon: HelpCircle, label: "Help & Support", href: "/dashboard/support" }] : []),
    ];

    const standardItems = [
        { icon: Home, label: "Overview", href: "/dashboard" },
        ...(FLAGS.analytics ? [{ icon: BarChart3, label: "My History", href: "/dashboard/analytics" }] : []),
        { icon: User, label: "Profile", href: "/dashboard/settings" },
        ...(FLAGS.notifications ? [{ icon: Bell, label: "Notification", href: "/dashboard/notifications" }] : []),
        ...(FLAGS.support ? [{ icon: HelpCircle, label: "Help & Support", href: "/dashboard/support" }] : []),
    ];

    const menuItems = isAdmin ? adminItems : standardItems;

    return (
        <div className="fixed inset-0 z-[100] flex justify-end">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-[2px] animate-in fade-in duration-300"
                onClick={onClose}
            />

            {/* Menu Panel */}
            <div className="relative w-[340px] h-[95vh] my-auto mr-4 bg-[#111A22] border border-[#2A4A5A]/40 rounded-[2.5rem] shadow-2xl animate-in slide-in-from-right-8 duration-500 flex flex-col overflow-hidden">

                {/* Header */}
                <div className="p-8 flex items-center justify-between">
                    <h2 className="text-2xl font-black tracking-tighter text-white">moo·doo</h2>
                    <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-white/5 text-white/40 hover:text-white">
                        <X className="w-6 h-6" />
                    </Button>
                </div>

                {/* Content */}
                <div className="flex-1 px-4 pb-8 overflow-y-auto no-scrollbar">
                    {/* User Card */}
                    <div className="bg-[#141E28] p-6 rounded-[2rem] mb-8 flex items-center gap-4 border border-[#2A4A5A]/40 relative overflow-hidden">
                        <div className="flex-1">
                            <h3 className="text-lg font-black text-white tracking-tight leading-tight mb-1">
                                Hello, {user?.preferred_name || user?.name || ""}!
                            </h3>
                            <p className="text-[11px] text-white/40 font-semibold leading-relaxed">
                                Get better with yourself by learning about your emotion
                            </p>
                        </div>
                        <div className="w-16 h-16 rounded-2xl bg-[#E3C804] flex items-end justify-center overflow-hidden shrink-0">
                            <div className="w-10 h-10 bg-white rounded-full translate-y-3" />
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <div className="space-y-1">
                        {menuItems.map((item, index) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href;

                            return (
                                <Link
                                    key={index}
                                    href={item.href}
                                    onClick={onClose}
                                    className={cn(
                                        "flex items-center justify-between p-4 rounded-2xl transition-all border border-transparent",
                                        isActive
                                            ? "bg-[#141E28] text-white border-[#2A4A5A]/40"
                                            : "text-white/60 hover:bg-white/5 hover:text-white"
                                    )}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={cn(
                                            "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
                                            isActive ? "bg-white/10" : "bg-transparent"
                                        )}>
                                            <Icon className="w-5 h-5" />
                                        </div>
                                        <span className="text-sm font-black tracking-wide uppercase text-[11px] opacity-80">{item.label}</span>
                                    </div>
                                    <ChevronRight className="w-4 h-4 opacity-20" />
                                </Link>
                            );
                        })}

                        {/* Logout Trigger */}
                        <div className="mt-4 pt-4 border-t border-white/5">
                            <button
                                onClick={() => setShowLogoutConfirm(true)}
                                className="w-full flex items-center justify-between p-4 rounded-2xl text-[#FF4B4B] hover:bg-red-500/5 transition-all group"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center">
                                        <LogOut className="w-5 h-5" />
                                    </div>
                                    <span className="text-[11px] font-black uppercase tracking-wide">Logout</span>
                                </div>
                                <ChevronRight className="w-4 h-4 opacity-50" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Logout Confirmation Overlay */}
                {showLogoutConfirm && (
                    <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-300">
                        <div className="bg-[#141E28] w-full border border-[#2A4A5A]/40 rounded-[2.5rem] p-8 shadow-2xl animate-in zoom-in-95 duration-300">
                            <h3 className="text-xl font-black text-white tracking-tight mb-2">Don't be in a rush</h3>
                            <p className="text-xs text-white/40 font-semibold leading-relaxed mb-8">
                                Are you certain you want to logout?
                            </p>
                            <div className="flex gap-3">
                                <Button
                                    variant="ghost"
                                    onClick={() => setShowLogoutConfirm(false)}
                                    className="flex-1 py-7 rounded-2xl hover:bg-white/5 font-black uppercase text-[10px] tracking-widest text-white/60"
                                >
                                    No
                                </Button>
                                <Button
                                    onClick={handleLogout}
                                    className="flex-1 py-7 rounded-2xl bg-[#FF4B4B] hover:bg-[#FF4B4B]/90 text-white font-black uppercase text-[10px] tracking-widest"
                                >
                                    Yes, Logout
                                </Button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
