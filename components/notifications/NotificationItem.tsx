"use client";

import React from "react";
import { Notification } from "@/types/notification";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Check, Trash2, Flower, User } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { formatDistanceToNow, isToday, format } from "date-fns";

interface NotificationItemProps {
    notification: Notification;
    onMarkAsRead: (id: string) => void;
    onDelete: (id: string) => void;
}

function formatTimestamp(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMins < 2) return "Now";
    if (diffHours < 1) return `${diffMins} mins ago`;
    if (diffHours === 1) return "1 hr ago";
    if (diffHours < 24 && isToday(date)) return `${diffHours} hrs ago`;
    // For yesterday items show time of day
    return format(date, "h:mm aa").replace("AM", "am").replace("PM", "pm");
}

export function NotificationItem({ notification, onMarkAsRead, onDelete }: NotificationItemProps) {
    const isUnread = !notification.is_read;

    return (
        <div className={cn(
            "relative px-0 py-4 border-b border-white/5",
            isUnread ? "border-l-2 border-l-[#E3C804] pl-3" : "pl-0"
        )}>
            <div className="flex gap-3 pr-8">
                {/* Yellow square avatar with person icon — always yellow for all types */}
                <div className="shrink-0">
                    <div className="w-11 h-11 rounded-xl bg-[#E3C804] flex items-center justify-center">
                        <User className="w-5 h-5 text-black" />
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-0.5">
                        <h4 className={cn(
                            "font-semibold text-sm truncate pr-2",
                            isUnread ? "text-white" : "text-white/70"
                        )}>
                            {notification.title}
                        </h4>
                        <span className="text-xs text-white/40 whitespace-nowrap flex-shrink-0">
                            {formatTimestamp(notification.created_at)}
                        </span>
                    </div>

                    <p className="text-xs text-white/50 mb-3 truncate leading-relaxed">
                        {notification.message}
                    </p>

                    {/* Action Type — yellow outlined CTA button */}
                    {notification.type === "action" && notification.metadata?.action_label && (
                        <Link href={notification.metadata.action_url || "#"}>
                            <button className="w-full border border-[#E3C804]/50 text-[#E3C804] bg-transparent rounded-xl py-2.5 text-sm font-medium hover:bg-[#E3C804]/5 transition-colors">
                                {notification.metadata.action_label}
                            </button>
                        </Link>
                    )}

                    {/* Insight Type — dark inline card */}
                    {notification.type === "insight" && notification.metadata?.insight && (
                        <div className="bg-[#1A1A1A] rounded-xl p-3 flex items-center gap-3">
                            <Flower className="w-10 h-10 text-[#E3C804] shrink-0" />
                            <div>
                                <div className="text-[10px] text-white/40 uppercase tracking-widest mb-0.5">
                                    {notification.metadata.insight.label}
                                </div>
                                <div className="text-sm font-bold text-white">
                                    {notification.metadata.insight.mood}
                                </div>
                                <div className="text-[10px] text-white/30 mt-0.5">
                                    Last Updated: {formatDistanceToNow(new Date(notification.metadata.insight.last_updated_at), { addSuffix: true })}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Context menu dots — always visible (mobile-first app) */}
            <div className="absolute top-4 right-0">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 rounded-full hover:bg-white/10 text-white/40 hover:text-white"
                        >
                            <MoreHorizontal className="w-4 h-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        align="end"
                        className="bg-[#1C1C1E] border border-white/10 rounded-xl shadow-xl min-w-[160px] p-1"
                    >
                        <DropdownMenuItem
                            onClick={() => onMarkAsRead(notification.id)}
                            className="cursor-pointer text-white hover:bg-white/10 rounded-lg flex items-center gap-2 py-2.5 px-3"
                        >
                            <Check className="w-4 h-4" />
                            <span className="text-sm">Mark as read</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => onDelete(notification.id)}
                            className="cursor-pointer text-red-400 hover:bg-red-500/10 hover:text-red-400 rounded-lg flex items-center gap-2 py-2.5 px-3"
                        >
                            <Trash2 className="w-4 h-4" />
                            <span className="text-sm">Delete</span>
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
    );
}
