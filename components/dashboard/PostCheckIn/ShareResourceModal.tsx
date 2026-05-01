"use client";

import React, { useState } from 'react';
import { X, Mic, Send, Image as ImageIcon, Link as LinkIcon, PlaySquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { resourceService } from '@/services/resources';

interface ShareResourceModalProps {
    isOpen: boolean;
    onClose: () => void;
    moodName: string;
    workspaceId?: string;
}

export function ShareResourceModal({ isOpen, onClose, moodName, workspaceId }: ShareResourceModalProps) {
    const [step, setStep] = useState(1);
    const [name, setName] = useState("");
    const [url, setUrl] = useState("");
    const [selectedType, setSelectedType] = useState<'music' | 'video' | 'podcast' | 'meme' | 'other'>('other');
    const [isLoading, setIsLoading] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async () => {
        if (!workspaceId || !url.trim()) return;

        setIsLoading(true);
        try {
            await resourceService.createResource({
                name: name.trim() || `${moodName} pick-me-up`,
                type: selectedType,
                workspace_id: workspaceId,
                url: url.trim(),
            });
            setStep(2);
            setTimeout(() => {
                onClose();
                setStep(1);
                setName("");
                setUrl("");
                setSelectedType('other');
            }, 2000);
        } catch (error) {
            console.error("Failed to share resource", error);
        } finally {
            setIsLoading(false);
        }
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

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={`Title (e.g. "${moodName} pick-me-up")`}
                            className="w-full bg-[#2A2B2E] rounded-2xl px-4 py-3 mb-3 text-white placeholder:text-white/20 border border-white/5 focus:outline-none focus:border-[#E3C804]/50 transition-colors text-sm"
                        />

                        <div className="relative mb-4">
                            <textarea
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                placeholder="Paste a link — music, video, podcast, GIF, meme, etc."
                                className="w-full h-[150px] bg-[#2A2B2E] rounded-2xl p-4 text-white placeholder:text-white/20 resize-none border border-white/5 focus:outline-none focus:border-[#E3C804]/50 transition-colors"
                            />

                            {/* Type selector */}
                            <div className="absolute bottom-3 left-3 flex items-center gap-2">
                                <button
                                    onClick={() => setSelectedType('meme')}
                                    className={cn("p-2 rounded-full transition-colors", selectedType === 'meme' ? "bg-[#E3C804]/20 text-[#E3C804]" : "hover:bg-white/10 text-white/40")}
                                >
                                    <ImageIcon className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => setSelectedType('other')}
                                    className={cn("p-2 rounded-full transition-colors", selectedType === 'other' ? "bg-[#E3C804]/20 text-[#E3C804]" : "hover:bg-white/10 text-white/40")}
                                >
                                    <LinkIcon className="w-4 h-4" />
                                </button>
                                <button
                                    onClick={() => setSelectedType('podcast')}
                                    className={cn("p-2 rounded-full transition-colors", selectedType === 'podcast' ? "bg-[#E3C804]/20 text-[#E3C804]" : "hover:bg-white/10 text-white/40")}
                                >
                                    <Mic className="w-4 h-4" />
                                </button>
                            </div>

                            <button
                                onClick={handleSubmit}
                                disabled={!url.trim() || isLoading}
                                className="absolute bottom-3 right-3 p-2 rounded-full bg-[#E3C804] text-black disabled:opacity-50 disabled:cursor-not-allowed hover:bg-[#E3C804]/90 transition-all flex items-center justify-center"
                            >
                                {isLoading ? (
                                    <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                                ) : (
                                    <Send className="w-4 h-4" />
                                )}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="p-12 flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
                        {/* Custom abstract graphic representing multi-media */}
                        <div className="relative w-24 h-24 mb-6 flex justify-center items-center">
                            <div className="absolute top-2 right-2 w-12 h-12 bg-[#10B981]/20 rounded-xl border border-[#10B981]/30 flex items-center justify-center rotate-12 backdrop-blur-sm">
                                <ImageIcon className="w-6 h-6 text-[#10B981]" />
                            </div>
                            <div className="absolute bottom-2 left-2 w-12 h-12 bg-[#3B82F6]/20 rounded-xl border border-[#3B82F6]/30 flex items-center justify-center -rotate-12 backdrop-blur-sm">
                                <LinkIcon className="w-6 h-6 text-[#3B82F6]" />
                            </div>
                            <div className="absolute z-10 w-14 h-14 bg-[#EF4444]/20 rounded-xl border border-[#EF4444]/30 flex items-center justify-center shadow-lg backdrop-blur-md">
                                <PlaySquare className="w-7 h-7 text-[#EF4444]" />
                            </div>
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
