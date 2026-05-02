"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter, notFound } from "next/navigation";
import { FLAGS } from "@/lib/feature-flags";
import { Notification } from "@/types/notification";
import { notificationService } from "@/services/notifications";
import { NotificationItem } from "@/components/notifications/NotificationItem";
import { isToday, isYesterday } from "date-fns";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function NotificationsPage() {
    if (!FLAGS.notifications) notFound();
    const router = useRouter();
    const { isAdmin } = useAuth();
    const { currentWorkspace } = useWorkspace();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [filter, setFilter] = useState<"all" | "create" | "read" | "unread">(
        isAdmin && FLAGS.broadcastNotification ? "create" : "all"
    );
    const [isLoading, setIsLoading] = useState(true);
    const [broadcastMessage, setBroadcastMessage] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [broadcastSentOk, setBroadcastSentOk] = useState(false);
    const [broadcastError, setBroadcastError] = useState("");

    useEffect(() => {
        // Only fetch notifications when not on create tab
        if (filter !== "create") {
            loadNotifications();
        } else {
            setIsLoading(false);
        }
    }, [filter]);

    const loadNotifications = async () => {
        setIsLoading(true);
        try {
            const apiFilter = filter === "create" ? "all" : filter;
            const data = await notificationService.getNotifications(apiFilter as "all" | "read" | "unread");
            setNotifications(data);
        } catch (error) {
            console.error("Failed to load notifications", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleMarkAsRead = async (id: string) => {
        await notificationService.markAsRead(id);
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    };

    const handleMarkAllAsRead = async () => {
        await notificationService.markAllAsRead();
        setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
    };

    const handleDelete = async (id: string) => {
        await notificationService.deleteNotification(id);
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const handleBroadcast = async () => {
        if (!broadcastMessage.trim() || !currentWorkspace?.id) return;
        setIsSending(true);
        setBroadcastError("");
        try {
            await notificationService.broadcast(currentWorkspace.id, broadcastMessage.trim());
            setBroadcastMessage("");
            setBroadcastSentOk(true);
            setTimeout(() => setBroadcastSentOk(false), 2500);
        } catch (err: unknown) {
            const status = (err as { response?: { status?: number } })?.response?.status;
            if (status === 403) {
                setBroadcastError("You don't have permission to broadcast.");
            } else if (status === 400) {
                setBroadcastError("Message is required (1–500 characters).");
            } else {
                setBroadcastError("Failed to send. Please try again.");
            }
        } finally {
            setIsSending(false);
        }
    };

    const filteredNotifications = notifications.filter(n => {
        if (filter === "read") return n.is_read;
        if (filter === "unread") return !n.is_read;
        return true;
    });

    const todayItems = filteredNotifications.filter(n => isToday(new Date(n.created_at)));
    const yesterdayItems = filteredNotifications.filter(n => isYesterday(new Date(n.created_at)));
    const olderItems = filteredNotifications.filter(
        n => !isToday(new Date(n.created_at)) && !isYesterday(new Date(n.created_at))
    );

    const renderGroup = (title: string, items: Notification[]) => {
        if (items.length === 0) return null;
        return (
            <div className="mb-6">
                <h3 className="text-xs text-white/40 font-medium mb-2 px-0">{title}</h3>
                {items.map(n => (
                    <NotificationItem
                        key={n.id}
                        notification={n}
                        onMarkAsRead={handleMarkAsRead}
                        onDelete={handleDelete}
                    />
                ))}
            </div>
        );
    };

    const filterTabs = isAdmin && FLAGS.broadcastNotification
        ? (["create", "read", "unread"] as const)
        : (["all", "read", "unread"] as const);

    return (
        <div className="flex flex-col min-h-screen bg-black text-white">
            {/* Header */}
            <div className="px-4 py-4 flex items-center justify-between sticky top-0 bg-black/90 backdrop-blur-md z-10 border-b border-white/5">
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => router.back()}
                    className="rounded-full hover:bg-white/10 -ml-1 text-white"
                >
                    <ChevronLeft className="w-5 h-5" />
                </Button>
                <h1 className="text-base font-semibold tracking-tight">Notifications</h1>
                <div className="w-9" />
            </div>

            <div className="flex-1 px-4 pt-6 pb-10 w-full">
                {/* Filter pill tabs */}
                <div className="flex justify-center mb-5">
                    <div className="flex bg-[#1C1C1E] p-1 rounded-full gap-0.5">
                        {filterTabs.map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={cn(
                                    "px-5 py-1.5 rounded-full text-sm font-medium transition-all capitalize",
                                    filter === f
                                        ? "bg-white text-black shadow-sm"
                                        : "text-white/60 hover:text-white"
                                )}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Create tab — broadcast UI (admin only) */}
                {filter === "create" && (
                    <div className="flex flex-col gap-4">
                        <p className="text-sm text-white/60">What will you like your team mates to know</p>
                        <textarea
                            value={broadcastMessage}
                            onChange={(e) => { setBroadcastMessage(e.target.value); setBroadcastError(""); }}
                            placeholder="Add Message"
                            rows={6}
                            className="w-full bg-[#1A1B1E] border border-white/5 rounded-2xl p-4 text-white text-sm placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-[#E3C804]/50 resize-none"
                        />
                        {broadcastError && (
                            <p className="text-xs text-red-400">{broadcastError}</p>
                        )}
                        <button
                            onClick={handleBroadcast}
                            disabled={!broadcastMessage.trim() || isSending}
                            className={cn(
                                "w-full h-14 rounded-2xl font-bold text-sm transition-all",
                                broadcastMessage.trim() && !isSending
                                    ? broadcastSentOk
                                        ? "bg-green-500/20 text-green-400"
                                        : "bg-[#E3C804] text-black"
                                    : "bg-[#2A2B2E] text-white/30 cursor-not-allowed"
                            )}
                        >
                            {isSending ? "Sending..." : broadcastSentOk ? "Sent ✓" : "Send Notification"}
                        </button>
                    </div>
                )}

                {/* Notification list — shown for all/read/unread tabs */}
                {filter !== "create" && (
                    <>
                        {/* Mark all as read */}
                        <div className="flex justify-center mb-5">
                            <button
                                onClick={handleMarkAllAsRead}
                                className="flex items-center gap-2 text-xs font-medium text-white/50 hover:text-white transition-colors"
                            >
                                <CheckCheck className="w-4 h-4" />
                                Mark all as read
                            </button>
                        </div>

                        {/* Divider */}
                        <div className="border-b border-white/5 mb-4" />

                        {isLoading ? (
                            <div className="text-center text-white/40 py-10">Loading...</div>
                        ) : (
                            <>
                                {renderGroup("Today", todayItems)}
                                {renderGroup("Yesterday", yesterdayItems)}
                                {renderGroup("Older", olderItems)}

                                {filteredNotifications.length === 0 && (
                                    <div className="text-center text-white/40 py-10 flex flex-col items-center">
                                        <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mb-3">
                                            <CheckCheck className="w-7 h-7 opacity-50" />
                                        </div>
                                        <p className="text-sm text-white/50">No notifications found</p>
                                    </div>
                                )}
                            </>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
