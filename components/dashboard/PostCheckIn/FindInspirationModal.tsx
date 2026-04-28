"use client";

import React, { useState, useEffect } from 'react';
import { X, Music, Video, Mic, Smile, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { resourceService } from '@/services/resources';
import { ResourceResponse } from '@/types/api';

interface FindInspirationModalProps {
    isOpen: boolean;
    onClose: () => void;
    workspaceId?: string;
}

const CATEGORIES = [
    { id: 'all', label: 'All' },
    { id: 'music', label: 'Music', icon: Music },
    { id: 'video', label: 'Video', icon: Video },
    { id: 'podcast', label: 'Podcast', icon: Mic },
    { id: 'meme', label: 'Meme', icon: Smile },
    { id: 'other', label: 'Other', icon: MoreHorizontal },
];

export function FindInspirationModal({ isOpen, onClose, workspaceId }: FindInspirationModalProps) {
    const [activeCategory, setActiveCategory] = useState('all');
    const [resources, setResources] = useState<ResourceResponse[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isOpen && workspaceId) {
            setIsLoading(true);
            resourceService.getResources(workspaceId)
                .then(res => {
                    if (res.successfully && res.data) {
                        setResources(res.data);
                    }
                })
                .catch(err => console.error("Failed to fetch resources", err))
                .finally(() => setIsLoading(false));
        }
    }, [isOpen, workspaceId]);

    if (!isOpen) return null;

    const filteredResources = activeCategory === 'all' 
        ? resources 
        : resources.filter(r => r.type.toLowerCase() === activeCategory.toLowerCase());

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
                    {isLoading ? (
                        <div className="flex justify-center py-10">
                            <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                        </div>
                    ) : filteredResources.length === 0 ? (
                        <div className="text-center py-10 text-white/40 text-sm">
                            No resources shared yet.
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-4">
                            {filteredResources.map(res => (
                                <div key={res.id} className="group cursor-pointer">
                                    <div className="aspect-[4/3] rounded-xl mb-2 relative overflow-hidden bg-[#151515] flex flex-col items-center justify-center border border-white/5">
                                        {/* Dots Pattern Placeholder */}
                                        <div className="grid grid-cols-4 gap-3">
                                            {Array.from({ length: 12 }).map((_, i) => (
                                                <div key={i} className="w-1.5 h-1.5 bg-white rounded-sm" />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="text-xs font-medium text-white/90 line-clamp-2 leading-relaxed">
                                        {res.name}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
