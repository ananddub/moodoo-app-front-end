"use client";

import React, { useState, useEffect } from 'react';
import { X, Music, Video, Mic, Smile, MoreHorizontal, type LucideIcon } from "lucide-react";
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

const TYPE_ICON: Record<string, LucideIcon> = {
    music: Music,
    video: Video,
    podcast: Mic,
    meme: Smile,
    other: MoreHorizontal,
};

export function FindInspirationModal({ isOpen, onClose, workspaceId }: FindInspirationModalProps) {
    const [activeCategory, setActiveCategory] = useState('all');
    const [resources, setResources] = useState<ResourceResponse[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isOpen && workspaceId) {
            setIsLoading(true);
            resourceService.getResources(workspaceId)
                .then(res => {
                    console.log('[FindInspiration] API response:', res);
                    if (res.successfully && res.data) {
                        console.log('[FindInspiration] Resources loaded:', res.data.map(r => ({ id: r.id, name: r.name, url: r.url, type: r.type })));
                        setResources(res.data);
                    } else {
                        console.warn('[FindInspiration] No data returned:', res);
                    }
                })
                .catch(err => console.error("[FindInspiration] Failed to fetch resources", err))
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
                            {filteredResources.map(res => {
                                const Icon = TYPE_ICON[res.type?.toLowerCase()] ?? MoreHorizontal;
                                return (
                                    <a
                                        key={res.id}
                                        href={res.url || undefined}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => {
                                            resourceService.recordView(res.id).catch(() => {});
                                            if (!res.url) {
                                                console.warn('[FindInspiration] Resource has no URL:', res);
                                            }
                                        }}
                                        className={cn("group block", res.url ? "cursor-pointer" : "cursor-not-allowed opacity-60")}
                                    >
                                        <div className={cn(
                                            "aspect-4/3 rounded-xl mb-2 relative overflow-hidden bg-[#151515] flex items-center justify-center border transition-colors",
                                            res.url ? "border-white/5 group-hover:border-[#E3C804]/40" : "border-red-500/30"
                                        )}>
                                            <Icon className="w-10 h-10 text-white/60 group-hover:text-[#E3C804] transition-colors" />
                                            {!res.url && (
                                                <span className="absolute bottom-1.5 left-1.5 text-[9px] bg-red-500/70 text-white px-1.5 py-0.5 rounded font-medium">
                                                    No link
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs font-medium text-white/90 line-clamp-2 leading-relaxed">
                                            {res.name}
                                        </div>
                                    </a>
                                );
                            })}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
