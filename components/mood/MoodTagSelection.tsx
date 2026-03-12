"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Check } from "lucide-react";
import { getMoodTags } from "@/lib/mood-mapping";
import { cn } from "@/lib/utils";

interface MoodTagSelectionProps {
    x: number;
    y: number;
    onBack?: () => void;
    onContinue: (tags: string[]) => void;
    isEmbedded?: boolean;
}

export function MoodTagSelection({ x, y, onBack, onContinue, isEmbedded }: MoodTagSelectionProps) {
    const suggestedTags = getMoodTags(x, y);
    const [selectedTags, setSelectedTags] = useState<string[]>([]);

    const toggleTag = (tag: string) => {
        if (selectedTags.includes(tag)) {
            setSelectedTags(prev => prev.filter(t => t !== tag));
        } else {
            setSelectedTags(prev => [...prev, tag]);
        }
    };

    if (isEmbedded) {
        return (
            <div className="flex flex-col gap-6">
                <div className="flex flex-wrap gap-2.5">
                    {suggestedTags.map(tag => (
                        <button
                            key={tag}
                            onClick={() => toggleTag(tag)}
                            className={cn(
                                "px-5 py-2.5 rounded-lg border-2 transition-all duration-200 text-sm font-semibold",
                                selectedTags.includes(tag)
                                    ? "bg-white text-black border-white shadow-[0_0_15px_rgba(255,255,255,0.15)]"
                                    : "bg-transparent border-white/30 text-white/80 hover:border-white/50"
                            )}
                        >
                            {tag}
                        </button>
                    ))}
                </div>

                <Button
                    onClick={() => onContinue(selectedTags)}
                    size="lg"
                    className={cn(
                        "w-full rounded-2xl py-7 text-sm font-bold transition-all active:scale-[0.98]",
                        selectedTags.length > 0
                            ? "bg-[#E3C804] text-black hover:bg-[#E3C804]/90 shadow-lg shadow-[#E3C804]/20"
                            : "bg-[#8A7A1A] text-black/60 cursor-not-allowed"
                    )}
                    disabled={selectedTags.length === 0}
                >
                    Continue
                </Button>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full animate-in fade-in slide-in-from-right duration-300">
            <div className="flex items-center mb-6">
                <Button variant="ghost" size="icon" onClick={onBack} className="mr-2">
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <h2 className="text-2xl font-bold">What describes it best?</h2>
            </div>

            <p className="text-foreground/60 mb-8 px-2">
                Select the feelings that match your mood right now.
            </p>

            <div className="flex-1">
                <div className="flex flex-wrap gap-3 p-2">
                    {/* Primary/Suggested Tags */}
                    {suggestedTags.map(tag => (
                        <button
                            key={tag}
                            onClick={() => toggleTag(tag)}
                            className={cn(
                                "px-6 py-3 rounded-full border transition-all duration-200 text-sm font-medium",
                                selectedTags.includes(tag)
                                    ? "bg-primary text-primary-foreground border-primary shadow-lg scale-105"
                                    : "bg-card border-border hover:border-primary/50"
                            )}
                        >
                            {tag}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-8 flex justify-end">
                <Button
                    size="lg"
                    className="w-full sm:w-auto rounded-full px-8"
                    onClick={() => onContinue(selectedTags)}
                    disabled={selectedTags.length === 0}
                >
                    Continue <Check className="ml-2 w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}
