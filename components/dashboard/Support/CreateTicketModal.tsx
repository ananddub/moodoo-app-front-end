"use client";

import React, { useState } from "react";
import { X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { supportService } from "@/services/support";
import { TicketPriority } from "@/types/api";

interface CreateTicketModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreated: () => void;
}

const PRIORITIES: { value: TicketPriority; label: string; color: string }[] = [
    { value: "low", label: "Low", color: "text-white/60" },
    { value: "medium", label: "Medium", color: "text-[#E3C804]" },
    { value: "high", label: "High", color: "text-[#FF6B6B]" },
];

export function CreateTicketModal({ isOpen, onClose, onCreated }: CreateTicketModalProps) {
    const [subject, setSubject] = useState("");
    const [body, setBody] = useState("");
    const [priority, setPriority] = useState<TicketPriority>("medium");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    if (!isOpen) return null;

    const canSubmit = subject.trim().length > 0 && body.trim().length > 0 && !isSubmitting;

    const handleSubmit = async () => {
        if (!canSubmit) return;
        setIsSubmitting(true);
        setError("");
        try {
            const res = await supportService.createTicket({
                subject: subject.trim(),
                body: body.trim(),
                priority,
            });
            if (res.successfully) {
                setSubject("");
                setBody("");
                setPriority("medium");
                onCreated();
                onClose();
            } else {
                setError(res.message || "Failed to create ticket");
            }
        } catch {
            setError("Failed to create ticket. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-[#111A22] rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">

                <div className="p-6 pb-2 shrink-0 flex items-start justify-between">
                    <div>
                        <h3 className="text-xl font-bold text-white mb-1">New Support Ticket</h3>
                        <p className="text-sm text-white/50">We'll get back to you within 24 hours.</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-white/10 transition-colors -mr-2 -mt-2"
                    >
                        <X className="w-5 h-5 text-white/60" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 pt-4 space-y-4">
                    {/* Subject */}
                    <div>
                        <label className="block text-xs text-white/60 uppercase tracking-widest mb-2">Subject</label>
                        <input
                            type="text"
                            value={subject}
                            onChange={(e) => setSubject(e.target.value)}
                            maxLength={120}
                            placeholder="What's this about?"
                            className="w-full bg-[#1A2530] border border-white/10 rounded-xl h-12 px-4 text-white text-sm placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-[#E3C804]/50"
                        />
                    </div>

                    {/* Body */}
                    <div>
                        <label className="block text-xs text-white/60 uppercase tracking-widest mb-2">Description</label>
                        <textarea
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            rows={6}
                            placeholder="Tell us what's happening — include any steps to reproduce."
                            className="w-full bg-[#1A2530] border border-white/10 rounded-xl p-4 text-white text-sm placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-[#E3C804]/50 resize-none"
                        />
                    </div>

                    {/* Priority */}
                    <div>
                        <label className="block text-xs text-white/60 uppercase tracking-widest mb-2">Priority</label>
                        <div className="flex gap-2">
                            {PRIORITIES.map(p => (
                                <button
                                    key={p.value}
                                    onClick={() => setPriority(p.value)}
                                    className={cn(
                                        "flex-1 h-10 rounded-xl text-sm font-medium transition-colors border",
                                        priority === p.value
                                            ? "bg-white/10 border-white/30 " + p.color
                                            : "bg-[#1A2530] border-white/5 text-white/40 hover:text-white/70"
                                    )}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {error && <p className="text-xs text-red-400">{error}</p>}
                </div>

                <div className="p-6 pt-2 shrink-0 border-t border-white/5">
                    <button
                        onClick={handleSubmit}
                        disabled={!canSubmit}
                        className={cn(
                            "w-full h-12 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2",
                            canSubmit
                                ? "bg-[#E3C804] text-black hover:bg-[#E3C804]/90"
                                : "bg-[#2A2B2E] text-white/30 cursor-not-allowed"
                        )}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Creating…
                            </>
                        ) : (
                            "Create Ticket"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
