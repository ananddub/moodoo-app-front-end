"use client";

import React, { useState } from 'react';
import { X, Mic, Send, Image as ImageIcon, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ShareResourceModalProps {
    isOpen: boolean;
    onClose: () => void;
    moodName: string;
}

export function ShareResourceModal({ isOpen, onClose, moodName }: ShareResourceModalProps) {
    const [step, setStep] = useState(1);
    const [content, setContent] = useState("");

    if (!isOpen) return null;

    const handleSubmit = () => {
        // Mock submission
        setStep(2);
        setTimeout(() => {
            onClose();
            setStep(1);
            setContent("");
        }, 2000);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-[#1A1B1E] rounded-3xl border border-white/10 overflow-hidden shadow-2xl relative">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10 transition-colors z-10"
                >
                    <X className="w-5 h-5 text-white/60" />
                </button>

                {step === 1 ? (
                    <div className="p-6 pt-12">
                        <h3 className="text-xl font-bold text-white mb-2">Share a Resource</h3>
                        <p className="text-sm text-white/50 mb-6">
                            A few teammates need an uplift — Share a GIF, song, podcast etc.
                        </p>

                        <div className="relative mb-4">
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Add GIFs, Music, Videos, Podcasts, Funny Images, Quotes, Memories together, etc."
                                className="w-full h-[150px] bg-[#2A2B2E] rounded-2xl p-4 text-white placeholder:text-white/20 resize-none border border-white/5 focus:outline-none focus:border-[#E3C804]/50 transition-colors"
                            />

                            {/* Action Bar inside textarea */}
                            <div className="absolute bottom-3 left-3 flex items-center gap-2">
                                <button className="p-2 rounded-full hover:bg-white/10 transition-colors">
                                    <ImageIcon className="w-4 h-4 text-white/40" />
                                </button>
                                <button className="p-2 rounded-full hover:bg-white/10 transition-colors">
                                    <LinkIcon className="w-4 h-4 text-white/40" />
                                </button>
                                <button className="p-2 rounded-full hover:bg-white/10 transition-colors">
                                    <Mic className="w-4 h-4 text-white/40" />
                                </button>
                            </div>

                            <button
                                onClick={handleSubmit}
                                disabled={!content.trim()}
                                className="absolute bottom-3 right-3 p-2 rounded-full bg-[#E3C804] text-black disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#E3C804]/90 transition-all"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="p-12 flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
                        <div className="w-16 h-16 rounded-full bg-[#10B981]/20 flex items-center justify-center mb-4">
                            <div className="w-8 h-8 rounded-full bg-[#10B981] animate-ping absolute" />
                            <Send className="w-8 h-8 text-[#10B981] relative z-10" />
                        </div>
                        <h3 className="text-xl font-bold text-white mb-2">Resource Added!</h3>
                        <p className="text-sm text-white/50">
                            The resource has been added successfully.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
