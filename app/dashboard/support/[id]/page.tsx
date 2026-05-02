"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams, notFound } from "next/navigation";
import { ChevronLeft, Clock, Paperclip, Send, X } from "lucide-react";
import { supportService } from "@/services/support";
import { TicketResponse, TicketStatus, TicketPriority, TicketAttachment } from "@/types/api";
import { FLAGS } from "@/lib/feature-flags";

function formatDateTime(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }) + " at " + d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

function formatBytes(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function StatusPill({ status }: { status: TicketStatus }) {
    if (status === "open") {
        return (
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#1A3A5C] text-[#4B9EFF] border border-[#4B9EFF]/30">
                Open
            </span>
        );
    }
    if (status === "in_progress") {
        return (
            <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#2A2A1A] text-[#E3C804] border border-[#E3C804]/30">
                In Progress
            </span>
        );
    }
    return (
        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#2A2A2A] text-white/50 border border-white/10">
            Closed
        </span>
    );
}

function PriorityLabel({ priority }: { priority: TicketPriority }) {
    const map: Record<TicketPriority, { label: string; color: string }> = {
        high: { label: "High", color: "text-[#FF4B4B]" },
        medium: { label: "Medium", color: "text-[#E3C804]" },
        low: { label: "Low", color: "text-white/50" },
    };
    const { label, color } = map[priority] ?? map.low;
    return <span className={`font-semibold text-sm ${color}`}>⊙ {label}</span>;
}

function Avatar({ name, url, size = 40 }: { name: string; url?: string; size?: number }) {
    const initials = name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
    if (url) {
        return (
            <img
                src={url}
                alt={name}
                style={{ width: size, height: size }}
                className="rounded-full object-cover shrink-0"
            />
        );
    }
    return (
        <div
            style={{ width: size, height: size }}
            className="rounded-full bg-[#E3C804] flex items-center justify-center text-black font-black text-xs shrink-0"
        >
            {initials}
        </div>
    );
}

function AttachmentBubble({ attachment, onPreview }: { attachment: TicketAttachment; onPreview: (a: TicketAttachment) => void }) {
    const isImage = attachment.content_type.startsWith("image/");
    return (
        <button
            onClick={() => onPreview(attachment)}
            className="mt-3 w-full text-left rounded-xl overflow-hidden border border-white/10 hover:border-white/20 transition-colors"
        >
            {isImage && (
                <img src={attachment.url} alt={attachment.filename} className="w-full h-28 object-cover object-top" />
            )}
            <div className="flex items-center gap-2.5 px-3 py-2 bg-white/5">
                <div className="w-7 h-7 rounded-lg bg-[#E3C804]/10 flex items-center justify-center shrink-0">
                    <Paperclip className="w-3.5 h-3.5 text-[#E3C804]" />
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-[#E3C804] text-[11px] font-semibold truncate leading-snug">{attachment.filename}</p>
                    <p className="text-white/30 text-[10px] leading-snug">{formatBytes(attachment.size_bytes)}</p>
                </div>
            </div>
        </button>
    );
}

export default function TicketDetailPage() {
    if (!FLAGS.support) notFound();
    const router = useRouter();
    const params = useParams<{ id: string }>();
    const [ticket, setTicket] = useState<TicketResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [reply, setReply] = useState("");
    const [sending, setSending] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [pendingAttachments, setPendingAttachments] = useState<TicketAttachment[]>([]);
    const [previewAttachment, setPreviewAttachment] = useState<TicketAttachment | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!params.id) return;
        supportService.getTicket(params.id).then((res) => {
            if (res.successfully && res.data) setTicket(res.data);
        }).finally(() => setLoading(false));
    }, [params.id]);

    async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploading(true);
        try {
            const res = await supportService.uploadAttachment(file);
            if (res.successfully && res.data) {
                setPendingAttachments((prev) => [...prev, res.data!]);
            }
        } finally {
            setUploading(false);
            e.target.value = "";
        }
    }

    function removePendingAttachment(id: string) {
        setPendingAttachments((prev) => prev.filter((a) => a.id !== id));
    }

    async function handleSendReply() {
        if (!reply.trim() || !ticket) return;
        setSending(true);
        try {
            const res = await supportService.replyToTicket(ticket.id, {
                body: reply.trim(),
                attachment_ids: pendingAttachments.map((a) => a.id),
            });
            if (res.successfully && res.data) {
                setTicket(res.data);
                setReply("");
                setPendingAttachments([]);
            }
        } finally {
            setSending(false);
        }
    }

    const allAttachments = ticket?.messages.flatMap((m) => m.attachments) ?? [];
    const isOpen = ticket?.status !== "closed";

    if (loading) {
        return (
            <div className="flex flex-col min-h-screen bg-black text-white items-center justify-center">
                <p className="text-white/30 text-sm">Loading...</p>
            </div>
        );
    }

    if (!ticket) {
        return (
            <div className="flex flex-col min-h-screen bg-black text-white items-center justify-center">
                <p className="text-white/30 text-sm">Ticket not found</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-black text-white">
            {/* Header */}
            <div className="flex items-center justify-center px-4 pt-6 pb-4 relative shrink-0">
                <button
                    onClick={() => router.back()}
                    className="absolute left-4 p-2 rounded-full hover:bg-white/5 transition-colors"
                >
                    <ChevronLeft className="w-5 h-5 text-white/70" />
                </button>
                <h1 className="text-base font-bold text-white">Help &amp; Support</h1>
            </div>

            {/* Scrollable content */}
            <div className={`flex-1 overflow-y-auto px-4 pb-4 ${isOpen ? "pb-28" : ""}`}>
                {/* Title */}
                <div className="mb-5">
                    <h2 className="text-2xl font-black text-white tracking-tight leading-tight mb-1">
                        {ticket.subject}
                    </h2>
                    <div className="flex items-center gap-1.5 text-white/40">
                        <Clock className="w-3.5 h-3.5" />
                        <span className="text-xs">Last Activity: {formatDateTime(ticket.last_activity_at)}</span>
                    </div>
                </div>

                {/* Messages */}
                <div className="space-y-3 mb-6">
                    {ticket.messages.map((msg) => (
                        <div key={msg.id} className="bg-[#111A22] rounded-2xl p-4">
                            <div className="flex items-center gap-3 mb-3">
                                <Avatar name={msg.author_name} url={msg.author_avatar_url} size={36} />
                                <div>
                                    <p className="text-sm font-bold text-white leading-tight">{msg.author_name}</p>
                                    <div className="flex items-center gap-1 text-white/40">
                                        <Clock className="w-3 h-3" />
                                        <span className="text-[11px]">{formatDateTime(msg.created_at)}</span>
                                    </div>
                                </div>
                            </div>

                            <p className="text-sm text-white/80 leading-relaxed whitespace-pre-line">{msg.body}</p>

                            {msg.attachments.map((att) => (
                                <AttachmentBubble
                                    key={att.id}
                                    attachment={att}
                                    onPreview={setPreviewAttachment}
                                />
                            ))}

                            {msg.is_support_team && (
                                <div className="mt-4 pt-3 border-t border-white/5">
                                    <div className="flex items-center gap-2 text-white/60 text-sm">
                                        <span className="font-black tracking-tight">moo·doo</span>
                                        <span className="text-white/20">|</span>
                                        <span className="text-xs">Support Team</span>
                                    </div>
                                    <p className="text-xs text-white/30 mt-0.5">
                                        help &amp; support: <a
                                            href="mailto:support@moodoo.com"
                                            className="text-[#4B9EFF] hover:underline"
                                        >
                                            support@moodoo.com
                                        </a>
                                    </p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {/* Ticket Details */}
                <div className="bg-[#111A22] rounded-2xl p-4 mb-4">
                    <h3 className="text-sm font-black text-white mb-4">Ticket Details</h3>
                    <div className="space-y-0">
                        <div className="flex items-center justify-between py-3 border-b border-white/5">
                            <span className="text-sm text-white/50">Status</span>
                            <StatusPill status={ticket.status} />
                        </div>
                        <div className="flex items-center justify-between py-3 border-b border-white/5">
                            <span className="text-sm text-white/50">Priority</span>
                            <PriorityLabel priority={ticket.priority} />
                        </div>
                        <div className="flex items-center justify-between py-3 border-b border-white/5">
                            <span className="text-sm text-white/50">ID</span>
                            <span className="text-sm text-white font-medium">{ticket.display_id}</span>
                        </div>
                        <div className="flex items-center justify-between py-3 border-b border-white/5">
                            <span className="text-sm text-white/50">Date Created</span>
                            <span className="text-sm text-white font-medium">{formatDateTime(ticket.created_at)}</span>
                        </div>
                        <div className="flex items-center justify-between py-3">
                            <span className="text-sm text-white/50">Creator</span>
                            <div className="flex items-center gap-2">
                                <Avatar name={ticket.creator_name} url={ticket.creator_avatar_url} size={24} />
                                <span className="text-sm text-white font-medium">{ticket.creator_name}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Attachments section (if any) */}
                {allAttachments.length > 0 && (
                    <div className="bg-[#111A22] rounded-2xl p-4 mb-4">
                        <h3 className="text-sm font-black text-white mb-4">Attachments</h3>
                        <div className="space-y-3">
                            {allAttachments.map((att) => (
                                <button
                                    key={att.id}
                                    onClick={() => setPreviewAttachment(att)}
                                    className="w-full text-left"
                                >
                                    <span className="text-[#E3C804] text-xs font-semibold block leading-snug">{att.filename}</span>
                                    <span className="text-[#E3C804] text-xs opacity-70 block leading-snug">{att.url}</span>
                                    <span className="text-white/40 text-xs">({formatBytes(att.size_bytes)})</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Reply bar — open tickets only */}
            {isOpen && (
                <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-black border-t border-white/5 px-4 py-3">
                    {/* Pending attachments */}
                    {pendingAttachments.length > 0 && (
                        <div className="flex gap-2 mb-2 overflow-x-auto no-scrollbar pb-1">
                            {pendingAttachments.map((att) => (
                                <div key={att.id} className="relative shrink-0 w-16 h-16 rounded-xl overflow-hidden border border-white/10">
                                    {att.content_type.startsWith("image/") ? (
                                        <img src={att.url} alt={att.filename} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full bg-white/5 flex items-center justify-center">
                                            <Paperclip className="w-5 h-5 text-white/30" />
                                        </div>
                                    )}
                                    <button
                                        onClick={() => removePendingAttachment(att.id)}
                                        className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/70 flex items-center justify-center"
                                    >
                                        <X className="w-2.5 h-2.5 text-white" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="bg-[#111A22] rounded-2xl px-4 py-3 mb-3 min-h-[60px]">
                        <textarea
                            ref={textareaRef}
                            value={reply}
                            onChange={(e) => setReply(e.target.value)}
                            placeholder="Click to reply"
                            rows={2}
                            className="w-full bg-transparent text-sm text-white placeholder:text-white/20 outline-none resize-none leading-relaxed"
                        />
                    </div>
                    <div className="flex items-center justify-between">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*,.pdf,.doc,.docx"
                            className="hidden"
                            onChange={handleFileSelect}
                        />
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            className="p-2 rounded-xl hover:bg-white/5 transition-colors disabled:opacity-40"
                        >
                            <Paperclip className={`w-5 h-5 ${uploading ? "text-[#E3C804] animate-pulse" : "text-white/40"}`} />
                        </button>
                        <button
                            onClick={handleSendReply}
                            disabled={!reply.trim() || sending}
                            className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[#E3C804] hover:bg-[#E3C804]/90 disabled:opacity-40 disabled:cursor-not-allowed text-black font-black text-sm transition-all"
                        >
                            Send Reply
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* Attachment preview modal */}
            {previewAttachment && (
                <div
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 animate-in fade-in duration-200"
                    onClick={() => setPreviewAttachment(null)}
                >
                    <div
                        className="relative w-full max-w-sm bg-[#111A22] rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
                            <span className="text-sm font-bold text-white truncate pr-4">{previewAttachment.filename}</span>
                            <button
                                onClick={() => setPreviewAttachment(null)}
                                className="p-1.5 rounded-full hover:bg-white/5 text-white/40 hover:text-white transition-colors shrink-0"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="p-4">
                            {previewAttachment.content_type.startsWith("image/") ? (
                                <img
                                    src={previewAttachment.url}
                                    alt={previewAttachment.filename}
                                    className="w-full rounded-2xl object-contain max-h-[60vh]"
                                />
                            ) : (
                                <div className="py-8 text-center text-white/30 text-sm">
                                    Preview not available
                                </div>
                            )}
                            <p className="text-center text-white/30 text-xs mt-3">{formatBytes(previewAttachment.size_bytes)}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
