"use client";

import { Check, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter, notFound } from "next/navigation";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { planService } from "@/services/plans";
import { subscriptionService } from "@/services/subscriptions";
import { PlanResponse } from "@/types/api";
import { useWorkspace } from "@/context/WorkspaceContext";
import { FLAGS } from "@/lib/feature-flags";

// Static display metadata keyed by lowercase plan name
const PLAN_META: Record<string, { description: string; features: string[]; popular?: boolean; priceSub?: string }> = {
    standard: {
        description: "Perfect for small teams starting their mood journey.",
        features: ["Unlimited personal check-ins", "Basic team insights", "7-day history"],
    },
    pro: {
        description: "Comprehensive insights for growing teams.",
        features: ["Advanced team analytics", "Custom mood categories", "Unlimited history", "Priority support"],
        popular: true,
        priceSub: "/user /month",
    },
    enterprise: {
        description: "Scale empathy across your entire organization.",
        features: ["SSO & SAML", "Admin audit logs", "Custom data exports", "Dedicated success manager"],
    },
};

function formatPrice(amountPaise?: number): string {
    if (!amountPaise || amountPaise === 0) return "Free";
    return `₹${amountPaise.toLocaleString('en-IN')}`;
}

type BillingCycle = "yearly" | "monthly";

export default function PricingPage() {
    if (!FLAGS.pricing) notFound();
    const router = useRouter();
    const { currentWorkspace } = useWorkspace();
    const [allPlans, setAllPlans] = useState<PlanResponse[]>([]);
    const [billingCycle, setBillingCycle] = useState<BillingCycle>("yearly");
    const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isActivating, setIsActivating] = useState(false);

    const actualUserCount = (currentWorkspace?.stats?.accepted_members ?? 0) + (currentWorkspace?.stats?.pending_members ?? 0) || 1;

    useEffect(() => {
        planService.getPlans()
            .then(res => {
                if (res.successfully && res.data && res.data.length > 0) {
                    const activePlans = res.data.filter(p => p.is_active !== false);
                    setAllPlans(activePlans);
                }
            })
            .catch(() => { })
            .finally(() => setIsLoading(false));
    }, []);

    const plans = allPlans.filter(p => p.billing_cycle === billingCycle);

    useEffect(() => {
        if (plans.length === 0) return;
        const proPlan = plans.find(p => p.name?.toLowerCase().includes('pro'));
        setSelectedPlanId(proPlan?.id ?? plans[0]?.id ?? null);
    }, [billingCycle, allPlans]);

    const selectedPlan = plans.find(p => p.id === selectedPlanId);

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
                <div className="text-center mb-8">
                    <h1 className="text-4xl font-black tracking-tighter mb-4">Choose Your Plan</h1>
                    <p className="text-white/40 font-medium leading-relaxed max-w-[320px] mx-auto">
                        Find the right balance of features to help your team thrive. No hidden fees.
                    </p>
                </div>

                {/* Billing cycle toggle */}
                <div className="flex items-center justify-center mb-8">
                    <div className="flex bg-[#1E1E1E] rounded-full p-1 gap-1">
                        <button
                            onClick={() => setBillingCycle("yearly")}
                            className={cn(
                                "px-5 py-2 rounded-full text-[13px] font-bold transition-all",
                                billingCycle === "yearly"
                                    ? "bg-[#E3C804] text-black"
                                    : "text-white/50 hover:text-white"
                            )}
                        >
                            Annually
                        </button>
                        <button
                            onClick={() => setBillingCycle("monthly")}
                            className={cn(
                                "px-5 py-2 rounded-full text-[13px] font-bold transition-all",
                                billingCycle === "monthly"
                                    ? "bg-[#E3C804] text-black"
                                    : "text-white/50 hover:text-white"
                            )}
                        >
                            Monthly
                        </button>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex justify-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-white/30" />
                    </div>
                ) : plans.length === 0 ? (
                    <div className="text-center py-20 text-white/40">
                        <p className="text-sm">No plans available. Please try again later.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {plans.map((plan) => {
                            const meta = PLAN_META[plan.name?.toLowerCase() ?? ''] ?? { description: '', features: [] };
                            const isSelected = plan.id === selectedPlanId;
                            return (
                                <div
                                    key={plan.id}
                                    onClick={() => setSelectedPlanId(plan.id ?? null)}
                                    className={cn(
                                        "group relative p-6 rounded-[2rem] transition-all cursor-pointer border-2",
                                        isSelected
                                            ? "bg-[#1D1E22] border-[#E3C804] shadow-2xl shadow-[#E3C804]/10"
                                            : "bg-[#16171B] border-white/5 hover:border-white/10"
                                    )}
                                >
                                    {meta.popular && (
                                        <div className="absolute top-0 right-8 -translate-y-1/2 bg-[#E3C804] text-black text-[9px] font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg">
                                            Most Popular
                                        </div>
                                    )}

                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-xl font-black tracking-tight mb-1">{plan.name}</h3>
                                            <p className="text-xs text-white/40 font-medium">{meta.description}</p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-2xl font-black tracking-tighter">{formatPrice((plan.amount_paise ?? 0) * actualUserCount)}</div>
                                            <div className="text-[10px] text-white/40 font-bold uppercase">{actualUserCount} × {formatPrice(plan.amount_paise ?? 0)} {meta.priceSub ?? '/user'}</div>
                                        </div>
                                    </div>

                                    {meta.features.length > 0 && (
                                        <div className="space-y-3 pt-4 border-t border-white/5">
                                            {meta.features.map((feature, i) => (
                                                <div key={i} className="flex items-center gap-3">
                                                    <div className={cn(
                                                        "w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors",
                                                        isSelected ? "bg-[#E3C804]/20" : "bg-white/5"
                                                    )}>
                                                        <Check className={cn(
                                                            "w-3 h-3",
                                                            isSelected ? "text-[#E3C804]" : "text-white/20"
                                                        )} />
                                                    </div>
                                                    <span className="text-xs font-medium text-white/60">{feature}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}

                <div className="fixed bottom-0 left-0 right-0 p-6 bg-linear-to-t from-[#121214] via-[#121214] to-transparent">
                    <div className="max-w-md mx-auto w-full">
                        <Button
                            onClick={async () => {
                                if (!selectedPlan) return;
                                const isFree = !selectedPlan.amount_paise || selectedPlan.amount_paise === 0;
                                if (isFree) {
                                    setIsActivating(true);
                                    try {
                                        await subscriptionService.createSubscription({
                                            workspace_id: currentWorkspace!.id!,
                                            plan_id: selectedPlan.id!,
                                            max_users: actualUserCount,
                                        });
                                    } catch {
                                        // free plan activation failed silently — still proceed
                                    } finally {
                                        router.push("/dashboard");
                                    }
                                    return;
                                }
                                router.push(`/payment?planId=${selectedPlan.id}&planName=${encodeURIComponent(selectedPlan.name ?? '')}`);
                            }}
                            disabled={!selectedPlan || isLoading || isActivating}
                            className="w-full font-black py-9 rounded-2xl bg-[#E3C804] text-black hover:bg-[#E3C804]/90 text-xl transition-all active:scale-[0.98] shadow-2xl shadow-[#E3C804]/20 disabled:opacity-50"
                        >
                            {isActivating ? <Loader2 className="animate-spin mx-auto" /> : `Select ${selectedPlan?.name ?? ''} Plan`}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
