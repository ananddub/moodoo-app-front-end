"use client";

import { Check, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

const plans = [
    {
        name: "Standard",
        price: "$0",
        description: "Perfect for small teams starting their mood journey.",
        features: ["Unlimited personal check-ins", "Basic team insights", "7-day history"],
        id: "standard"
    },
    {
        name: "Pro",
        price: "$12",
        priceSub: "/user /month",
        description: "Comprehensive insights for growing teams.",
        features: ["Advanced team analytics", "Custom mood categories", "Unlimited history", "Priority support"],
        popular: true,
        id: "pro"
    },
    {
        name: "Enterprise",
        price: "Custom",
        description: "Scale empathy across your entire organization.",
        features: ["SSO & SAML", "Admin audit logs", "Custom data exports", "Dedicated success manager"],
        id: "enterprise"
    }
];

export default function PricingPage() {
    const router = useRouter();
    const [selectedPlan, setSelectedPlan] = useState("pro");

    return (
        <div className="flex min-h-screen flex-col bg-[#121214] text-white overflow-y-auto">
            {/* Header */}
            <div className="p-6 flex justify-between items-center bg-[#121214] sticky top-0 z-10 border-b border-white/5">
                <button onClick={() => router.back()} className="rounded-full p-2 hover:bg-white/5 text-white/60 hover:text-white transition-colors">
                    <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="flex flex-col items-center">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#E3C804] mb-0.5">Moo.doo Plans</span>
                    <span className="text-xs font-bold text-white/40">Step 4 of 5</span>
                </div>
                <div className="w-10" />
            </div>

            <div className="flex-1 max-w-lg mx-auto w-full p-6 pb-24">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-black tracking-tighter mb-4">Choose Your Plan</h1>
                    <p className="text-white/40 font-medium leading-relaxed max-w-[320px] mx-auto">
                        Find the right balance of features to help your team thrive. No hidden fees.
                    </p>
                </div>

                <div className="space-y-4">
                    {plans.map((plan) => (
                        <div
                            key={plan.id}
                            onClick={() => setSelectedPlan(plan.id)}
                            className={cn(
                                "group relative p-6 rounded-[2rem] transition-all cursor-pointer border-2",
                                selectedPlan === plan.id
                                    ? "bg-[#1D1E22] border-[#E3C804] shadow-2xl shadow-[#E3C804]/10"
                                    : "bg-[#16171B] border-white/5 hover:border-white/10"
                            )}
                        >
                            {plan.popular && (
                                <div className="absolute top-0 right-8 -translate-y-1/2 bg-[#E3C804] text-black text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">
                                    Most Popular
                                </div>
                            )}

                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-black tracking-tight mb-1">{plan.name}</h3>
                                    <p className="text-xs text-white/40 font-medium">{plan.description}</p>
                                </div>
                                <div className="text-right">
                                    <div className="text-2xl font-black tracking-tighter">{plan.price}</div>
                                    {plan.priceSub && <div className="text-[10px] text-white/40 font-bold uppercase">{plan.priceSub}</div>}
                                </div>
                            </div>

                            <div className="space-y-3 pt-4 border-t border-white/5">
                                {plan.features.map((feature, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <div className={cn(
                                            "w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors",
                                            selectedPlan === plan.id ? "bg-[#E3C804]/20" : "bg-white/5"
                                        )}>
                                            <Check className={cn(
                                                "w-3 h-3",
                                                selectedPlan === plan.id ? "text-[#E3C804]" : "text-white/20"
                                            )} />
                                        </div>
                                        <span className="text-xs font-medium text-white/60">{feature}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#121214] via-[#121214] to-transparent">
                    <div className="max-w-lg mx-auto w-full">
                        <Button
                            onClick={() => router.push("/payment")}
                            className="w-full font-black py-9 rounded-2xl bg-[#E3C804] text-black hover:bg-[#E3C804]/90 text-xl transition-all active:scale-[0.98] shadow-2xl shadow-[#E3C804]/20"
                        >
                            Select {plans.find(p => p.id === selectedPlan)?.name} Plan
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
