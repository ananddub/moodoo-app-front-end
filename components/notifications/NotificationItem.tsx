"use client";

import React from "react";
import { Notification } from "@/types/notification";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Check, Trash2, Flower } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface NotificationItemProps {
    notification: Notification;
    onMarkAsRead: (id: string) => void;
    onDelete: (id: string) => void;
}

export function NotificationItem({ notification, onMarkAsRead, onDelete }: NotificationItemProps) {
    const isUnread = !notification.isRead;

    return (
        <div className={cn(
            "p-4 rounded-2xl mb-3 transition-colors relative group",
            isUnread ? "bg-white/5 border border-white/10" : "bg-transparent hover:bg-white/5 border border-transparent"
        )}>
            <div className="flex gap-4">
                {/* Icon / Avatar */}
                <div className="flex-shrink-0">
                    <div className={cn(
                        "w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold",
                        notification.type === "action" || notification.type === "insight" ? "bg-[#E3C804] text-black" : "bg-white text-black"
                    )}>
                        {notification.type === "action" || notification.type === "insight" ? (
                            <div className="w-6 h-6 bg-black rounded-full" /> // Placeholder for a specific icon or just use avatar
                        ) : (
                            notification.user?.avatar || notification.user?.name?.[0] || "S"
                        )}
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start mb-1">
                        <h4 className={cn("font-bold text-sm truncate pr-2", isUnread ? "text-white" : "text-white/80")}>
                            {notification.title}
                        </h4>
                        <span className="text-xs text-white/40 whitespace-nowrap">
                            {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
                        </span>
                    </div>

                    <p className="text-xs text-white/60 mb-3 line-clamp-2 leading-relaxed">
                        {notification.message}
                    </p>

                    {/* Action Type */}
                    {notification.type === "action" && notification.metadata?.actionLabel && (
                        <Link href={notification.metadata.actionUrl || "#"}>
                            <Button
                                variant="outline"
                                className="w-full border-yellow-500/50 text-yellow-500 hover:bg-yellow-500/10 h-10 rounded-xl font-medium"
                            >
                                {notification.metadata.actionLabel}
                            </Button>
                        </Link>
                    )}

                    {/* Insight Type */}
                    {notification.type === "insight" && notification.metadata?.insightData && (
                        <div className="bg-[#121214] rounded-xl p-3 border border-white/5 flex items-center gap-3">
                            <Flower className="w-8 h-8 text-[#E3C804]" />
                            <div>
                                <div className="text-[10px] text-white/40 uppercase font-bold">Your Mood Today is</div>
                                <div className="text-sm font-bold text-white">High and Pleasant</div>
                                <div className="text-[10px] text-white/30 mt-1">Last Updated: 3 hours ago</div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Context Menu (Visible on Hover or always?) Design shows dots. */}
                {/* On Mobile it might appear on long press, but web needs trigger. */}
                {/* Let's show dots only on hover or active on mobile? Or always for clarity. */}
                <div className="absolute top-4 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full hover:bg-white/20">
                                <MoreHorizontal className="w-4 h-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-[#25262B] border-white/10 text-white">
                            {!notification.isRead && (
                                <DropdownMenuItem onClick={() => onMarkAsRead(notification.id)} className="cursor-pointer hover:bg-white/10">
                                    <Check className="w-4 h-4 mr-2" />
                                    Mark as read
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onClick={() => onDelete(notification.id)} className="cursor-pointer text-red-400 hover:bg-red-500/10 hover:text-red-400">
                                <Trash2 className="w-4 h-4 mr-2" />
                                Delete
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>
        </div>
    );
}
