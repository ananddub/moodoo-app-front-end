"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { X as CloseIcon, Play, Share2, BookOpen, Music } from "lucide-react";
import { cn } from "@/lib/utils";

import { getMoodColor } from "@/lib/mood-constants";

interface PostCheckInActionsProps {
    X: number;
    Y: number;
    tags: string[];
    onClose: () => void;
}

export function PostCheckInActions({ X, Y, tags, onClose }: PostCheckInActionsProps) {
    // Determine context: Positive vs Negative
    // Y is Pleasantness (0-10)
    const isPositive = Y > 5;
    const moodColor = getMoodColor(X, Y);

    const [activeTab, setActiveTab] = useState<"video" | "music" | "quote">("video");

    // Mock Data
    const INSPIRATION_RESOURCES = [
        { type: "video", title: "Meditation for Anxiety", duration: "10 min", thumbnail: "bg-blue-900" },
        { type: "music", title: "Calming Lo-Fi Beats", duration: "Play", thumbnail: "bg-purple-900" },
        { type: "quote", title: "Breathing Exercise", duration: "5 min", thumbnail: "bg-green-900" },
    ];

    const SHARE_PROMPTS = [
        "Share a song that pumps you up!",
        "Got a funny meme to share?",
        "What's a win you had today?",
    ];

    return (
        <div className="flex flex-col h-full animate-in zoom-in duration-300 relative bg-card rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
            {/* Header */}
            <div
                className="p-6 flex justify-between items-start"
                style={{ background: `linear-gradient(to bottom, ${moodColor}40, transparent)` }}
            >
                <div>
                    <h2 className="text-2xl font-bold mb-1">
                        {isPositive ? "Share your vibe!" : "Find Inspiration"}
                    </h2>
                    <p className="text-sm text-foreground/60">
                        {isPositive
                            ? "Your energy is contagious. Spread it to the team."
                            : "Teammates have shared resources to help lift you up."}
                    </p>
                </div>
                <Button variant="ghost" size="icon" onClick={onClose} className="rounded-full hover:bg-white/10">
                    <CloseIcon className="w-5 h-5" />
                </Button>
            </div>

            <div className="flex-1 p-6 overflow-y-auto">
                {isPositive ? (
                    // --- POSITIVE (Share) Flow ---
                    <div className="space-y-6">
                        <div className="p-6 rounded-2xl bg-primary/10 border border-primary/20 flex flex-col items-center text-center">
                            <div
                                className="w-12 h-12 rounded-full flex items-center justify-center text-primary-foreground mb-4 shadow-lg"
                                style={{ backgroundColor: moodColor, color: '#000' }}
                            >
                                <Share2 className="w-6 h-6" />
                            </div>
                            <h3 className="font-bold text-lg mb-2">Spread the Joy</h3>
                            <p className="text-sm text-foreground/70 mb-4">
                                You selected: <span className="text-primary font-medium">{tags.join(", ")}</span>
                            </p>
                            <input
                                type="text"
                                placeholder="Paste a link or type a message..."
                                className="w-full bg-background border border-border rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary outline-none"
                            />
                            <Button
                                className="w-full mt-4 rounded-xl text-black hover:opacity-90 transition-opacity"
                                style={{ backgroundColor: moodColor }}
                            >
                                Share with Team
                            </Button>
                        </div>

                        <div>
                            <h4 className="font-bold text-sm uppercase tracking-wider text-foreground/50 mb-4">Quick Shares</h4>
                            <div className="grid grid-cols-2 gap-3">
                                {SHARE_PROMPTS.map((prompt, i) => (
                                    <button key={i} className="p-4 rounded-xl bg-secondary/50 hover:bg-secondary text-left text-xs font-medium transition-colors">
                                        {prompt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    // --- NEGATIVE (Inspiration) Flow ---
                    <div className="space-y-6">
                        {/* Tabs */}
                        <div className="flex gap-2 pb-2">
                            {["video", "music", "quote"].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab as any)}
                                    className={cn(
                                        "px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors",
                                        activeTab === tab ? "bg-white text-black" : "bg-white/5 hover:bg-white/10 text-white/60"
                                    )}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* Resource Grid */}
                        <div className="grid grid-cols-1 gap-4">
                            {INSPIRATION_RESOURCES.map((res, i) => (
                                <div key={i} className="group relative aspect-video bg-black/40 rounded-xl overflow-hidden cursor-pointer hover:ring-2 ring-primary/50 transition-all">
                                    <div className={cn("absolute inset-0 opacity-50", res.thumbnail)} />
                                    <div className="absolute inset-0 flex flex-col justify-end p-4 bg-gradient-to-t from-black/80 to-transparent">
                                        <div className="flex items-center justify-between">
                                            <span className="font-bold text-white">{res.title}</span>
                                            <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center group-hover:bg-primary group-hover:text-black transition-colors">
                                                <Play className="w-3 h-3 ml-0.5 fill-current" />
                                            </div>
                                        </div>
                                        <span className="text-xs text-white/60 mt-1">{res.duration} • {res.type}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {!isPositive && (
                <div className="p-6 pt-0">
                    <Button onClick={onClose} variant="outline" className="w-full rounded-xl border-white/10 hover:bg-white/5">
                        I'm done for now
                    </Button>
                </div>
            )}
        </div>
    );
}
