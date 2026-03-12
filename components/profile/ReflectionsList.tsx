import React from "react";
import { Search, SlidersHorizontal, ArrowRight, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function ReflectionsList() {
    // Mock Data for reflections
    const reflections = [
        { id: 1, title: "Journal 02", subtitle: "Just Now", image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80" },
        { id: 2, title: "Journal 03", subtitle: "Today, 10:00 am", image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=800&q=80" },
        { id: 3, title: "Journal 04", subtitle: "Yesterday", image: "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=800&q=80" },
    ];

    return (
        <div className="bg-[#25262B] p-6 rounded-3xl border border-white/5">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white">Your Reflections</h3>
                <div className="flex gap-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-white/10 text-white/60">
                        <ArrowRight className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            {/* Search Bar */}
            <div className="flex gap-3 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                    <Input
                        placeholder="Search feelings"
                        className="pl-10 bg-[#1A1B1E] border-white/5 rounded-xl text-sm h-10 placeholder:text-white/20"
                    />
                </div>
                <Button variant="ghost" size="icon" className="h-10 w-10 bg-[#1A1B1E] border border-white/5 rounded-xl hover:bg-white/5">
                    <SlidersHorizontal className="w-4 h-4 text-white/60" />
                </Button>
            </div>

            {/* Private Note Hint */}
            <div className="bg-[#1A1B1E]/50 p-3 rounded-xl border border-white/5 flex items-center gap-3 mb-6">
                <div className="w-4 h-4 rounded text-white/40 flex items-center justify-center">
                    <svg width="12" height="14" viewBox="0 0 12 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3.5 6V3.5C3.5 2.11929 4.61929 1 6 1C7.38071 1 8.5 2.11929 8.5 3.5V6M3.5 6H2.5C1.67157 6 1 6.67157 1 7.5V11.5C1 12.3284 1.67157 13 2.5 13H9.5C10.3284 13 11 12.3284 11 11.5V7.5C11 6.67157 10.3284 6 9.5 6H8.5M3.5 6H8.5" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
                <span className="text-xs text-white/40">Your reflections are private to you</span>
            </div>

            {/* List */}
            <div className="grid grid-cols-3 gap-3">
                {reflections.map((item) => (
                    <div key={item.id} className="relative aspect-square rounded-xl overflow-hidden group cursor-pointer">
                        <img src={item.image} alt={item.title} className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity" />

                        {/* Overlay Content */}
                        <div className="absolute inset-0 flex flex-col justify-between p-3">
                            <div className="self-center mt-4 bg-white rounded-full p-1 opacity-80">
                                <Plus className="w-3 h-3 text-black" />
                            </div>
                            <div>
                                <div className="text-[10px] font-bold text-white truncate">{item.title}</div>
                                <div className="text-[8px] text-white/60 truncate">{item.subtitle}</div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
