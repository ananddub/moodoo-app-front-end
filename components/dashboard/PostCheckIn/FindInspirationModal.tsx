"use client";

import React, { useState } from 'react';
import { X, Music, Video, Mic, Smile, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

interface FindInspirationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'music', label: 'Music', icon: Music },
    { id: 'video', label: 'Video', icon: Video },
    { id: 'podcast', label: 'Podcast', icon: Mic },
    { id: 'meme', label: 'Meme', icon: Smile },
    { id: 'other', label: 'Other', icon: MoreHorizontal },
];

const MOCK_RESOURCES = [
    {
        id: 1,
        title: "Love Story - Taylor Swift",
        type: 'music',
        thumbnail: 'bg-red-500', // Placeholder color
    },
    {
        id: 2,
        title: "Will AI replace UI UX Designers",
        type: 'video',
        thumbnail: 'bg-blue-500',
    },
    {
        id: 3,
        title: "Don Norman and his theory",
        type: 'video',
        thumbnail: 'bg-zinc-700',
    },
    {
        id: 4,
        title: "Abstract: The Art of Design",
        type: 'video',
        thumbnail: 'bg-purple-500',
    },
    {
        id: 5,
        title: "Headspace: Guide to Meditation",
        type: 'other',
        thumbnail: 'bg-orange-400',
    },
    {
        id: 6,
        title: "The Art of Mastering Your Emotions",
        type: 'podcast',
        thumbnail: 'bg-emerald-600',
    },
];

export function FindInspirationModal({ isOpen, onClose }: FindInspirationModalProps) {
    const [activeCategory, setActiveCategory] = useState('all');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md bg-[#1A1B1E] rounded-3xl border border-white/10 overflow-hidden shadow-2xl relative flex flex-col max-h-[85vh]">

                {/* Header */}
                <div className="p-6 pb-2 shrink-0">
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="text-xl font-bold text-white mb-2">Find Inspiration</h3>
                            <p className="text-sm text-white/50">
                                You're not alone, teammates are sending helpful, uplifting resources
                            </p>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-full hover:bg-white/10 transition-colors -mr-2 -mt-2"
                        >
                            <X className="w-5 h-5 text-white/60" />
                        </button>
                    </div>

                    {/* Filters */}
                    <div className="flex items-center gap-4 mt-6 overflow-x-auto no-scrollbar pb-2">
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setActiveCategory(cat.id)}
                                className={cn(
                                    "text-sm font-medium whitespace-nowrap transition-colors pb-1 border-b-2",
                                    activeCategory === cat.id
                                        ? "text-[#E3C804] border-[#E3C804]"
                                        : "text-white/40 border-transparent hover:text-white/60"
                                )}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Content Grid */}
                <div className="flex-1 overflow-y-auto p-6 pt-2">
                    <div className="grid grid-cols-2 gap-4">
                        {MOCK_RESOURCES.map(res => (
                            <div key={res.id} className="group cursor-pointer">
                                <div className={cn("aspect-video rounded-xl mb-2 relative overflow-hidden", res.thumbnail)}>
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                                    {/* Mock Play Button */}
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                                            <div className="border-y-[6px] border-y-transparent border-l-[10px] border-l-white ml-1" />
                                        </div>
                                    </div>
                                </div>
                                <div className="text-xs font-medium text-white/90 line-clamp-2 leading-relaxed">
                                    {res.title}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}
