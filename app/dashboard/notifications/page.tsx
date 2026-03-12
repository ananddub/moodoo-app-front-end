"use client";

import React, { useEffect, useState } from "react";
import { ChevronLeft, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { Notification } from "@/types/notification";
import { notificationService } from "@/services/notifications";
import { NotificationItem } from "@/components/notifications/NotificationItem";
import { isToday, isYesterday } from "date-fns";
import { format } from "date-fns";

export default function NotificationsPage() {
    const router = useRouter();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [filter, setFilter] = useState<"all" | "read" | "unread">("all");
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadNotifications();
    }, []);

    const loadNotifications = async () => {
        setIsLoading(true);
        try {
            const data = await notificationService.getNotifications();
            setNotifications(data);
        } catch (error) {
            console.error("Failed to load notifications", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleMarkAsRead = async (id: string) => {
        await notificationService.markAsRead(id);
        // Optimistic update
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    };

    const handleMarkAllAsRead = async () => {
        await notificationService.markAllAsRead();
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    };

    const handleDelete = async (id: string) => {
        await notificationService.deleteNotification(id);
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const filteredNotifications = notifications.filter(n => {
        if (filter === "read") return n.isRead;
        if (filter === "unread") return !n.isRead;
        return true;
    });

    // Grouping Logic
    const today = filteredNotifications.filter(n => isToday(new Date(n.timestamp)));
    const yesterday = filteredNotifications.filter(n => isYesterday(new Date(n.timestamp)));
    const older = filteredNotifications.filter(n => !isToday(new Date(n.timestamp)) && !isYesterday(new Date(n.timestamp)));

    const renderGroup = (title: string, items: Notification[]) => {
        if (items.length === 0) return null;
        return (
            <div className="mb-8 animate-in slide-in-from-bottom-2 duration-500">
                <h3 className="text-xs text-white/40 uppercase font-bold tracking-wider mb-4">{title}</h3>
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
    }

    // Controls Render
    const renderControls = () => (
        <div className="flex bg-[#25262B] p-1 rounded-xl">
            {(["all", "read", "unread"] as const).map((f) => (
                <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all ${filter === f ? "bg-white text-black shadow-sm" : "text-white/60 hover:text-white"
                        } capitalization`}
                >
                    {f}
                </button>
            ))}
        </div>
    );

    return (
        <div className="flex h-full flex-col min-h-screen bg-background text-foreground">
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between sticky top-0 bg-background/80 backdrop-blur-md z-10">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full hover:bg-white/10 -ml-2">
                    <ChevronLeft className="w-6 h-6" />
                </Button>
                <h1 className="text-lg font-bold">Notification</h1>
                <div className="w-10"></div>
            </div>

            <div className="flex-1 p-6 max-w-md mx-auto w-full">
                {/* Controls */}
                <div className="flex justify-center mb-8">
                    {renderControls()}
                </div>

                <div className="flex justify-center mb-6">
                    <button
                        onClick={handleMarkAllAsRead}
                        className="flex items-center gap-2 text-xs font-medium text-white/60 hover:text-white transition-colors"
                    >
                        <CheckCheck className="w-4 h-4" />
                        Mark all as read
                    </button>
                </div>

                {isLoading ? (
                    <div className="text-center text-white/40 py-10">Loading...</div>
                ) : (
                    <>
                        {renderGroup("Today", today)}
                        {renderGroup("Yesterday", yesterday)}
                        {renderGroup("Older", older)}

                        {filteredNotifications.length === 0 && (
                            <div className="text-center text-white/40 py-10 flex flex-col items-center">
                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                                    <CheckCheck className="w-8 h-8 opacity-50" />
                                </div>
                                <p className="text-white/60">No notifications found</p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
