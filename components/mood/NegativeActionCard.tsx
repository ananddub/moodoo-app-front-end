import React from 'react';
import { Button } from "@/components/ui/button";

interface NegativeActionCardProps {
    onInspirationClick: () => void;
}

export function NegativeActionCard({ onInspirationClick }: NegativeActionCardProps) {
    return (
        <div className="w-full bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 shadow-2xl relative overflow-hidden transition-all duration-300 animate-in fade-in slide-in-from-bottom-4">
            {/* Subtle Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none" />
            
            <div className="relative z-10">
                <h3 className="text-xl font-bold text-white mb-2">Find your inspiration</h3>
                <p className="text-sm text-white/70 mb-6">
                    Need a boost? Visit the resources section for some inspiration
                </p>

                <Button 
                    className="w-full bg-[#E3C804] hover:bg-[#E3C804]/90 text-black font-semibold h-12 rounded-xl transition-all shadow-[0_0_20px_rgba(227,200,4,0.3)] hover:shadow-[0_0_30px_rgba(227,200,4,0.5)]"
                    onClick={onInspirationClick}
                >
                    Find Inspiration
                </Button>
            </div>
        </div>
    );
}
