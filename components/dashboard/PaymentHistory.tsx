"use client";

import React, { useEffect, useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Download, Loader2 } from "lucide-react";
import { subscriptionService } from "@/services/subscriptions";
import { planService } from "@/services/plans";
import { SubscriptionWithPlanResponse, SubscriptionResponse, PlanResponse } from "@/types/api";
import { FLAGS } from "@/lib/feature-flags";

function formatDate(dateStr?: string): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateLong(dateStr?: string): string {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
}

function formatAmount(amountPaise?: number): string {
    if (!amountPaise) return '₹0';
    return `₹${Math.round(amountPaise / 100)}`;
}

interface PaymentHistoryProps {
    subscription?: SubscriptionWithPlanResponse | null;
    isLoading?: boolean;
}

export function PaymentHistory({ subscription, isLoading: parentLoading }: PaymentHistoryProps) {
    const [history, setHistory] = useState<SubscriptionResponse[]>([]);
    const [plansMap, setPlansMap] = useState<Record<number, string>>({});
    const [isLoadingHistory, setIsLoadingHistory] = useState(true);
    const [invoiceLoading, setInvoiceLoading] = useState<Record<number, boolean>>({});
    const [invoiceError, setInvoiceError] = useState<Record<number, string>>({});

    const handleDownload = async (subId: number) => {
        setInvoiceLoading(prev => ({ ...prev, [subId]: true }));
        setInvoiceError(prev => ({ ...prev, [subId]: '' }));
        try {
            const res = await subscriptionService.getInvoiceUrl(subId);
            if (res.successfully && res.data?.url) {
                window.open(res.data.url, '_blank');
            }
        } catch {
            setInvoiceError(prev => ({ ...prev, [subId]: 'Invoice unavailable' }));
        } finally {
            setInvoiceLoading(prev => ({ ...prev, [subId]: false }));
        }
    };

    useEffect(() => {
        Promise.all([
            subscriptionService.getMySubscriptions(),
            planService.getPlans(),
        ])
            .then(([subsRes, plansRes]) => {
                if (subsRes.successfully && subsRes.data) {
                    setHistory(subsRes.data);
                }
                if (plansRes.successfully && plansRes.data) {
                    const map: Record<number, string> = {};
                    plansRes.data.forEach((p: PlanResponse) => {
                        if (p.id && p.name) map[p.id] = p.name;
                    });
                    setPlansMap(map);
                }
            })
            .catch(() => {})
            .finally(() => setIsLoadingHistory(false));
    }, []);

    const isLoading = parentLoading || isLoadingHistory;

    return (
        <div className="w-full">
            <Accordion type="single" collapsible>
                <AccordionItem value="payment-history" className="border-none">
                    <AccordionTrigger className="px-5 py-4 hover:no-underline group bg-[#111A22] rounded-2xl border border-[#2A4A5A]/40 data-[state=open]:rounded-b-none transition-all">
                        <div className="flex items-center justify-between w-full pr-2">
                            <span className="font-bold text-sm text-white">Payment History</span>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-5 pb-5 pt-0 bg-[#111A22] rounded-b-2xl border-x border-b border-[#2A4A5A]/40">

                        {/* Current Plan Card */}
                        <div className="bg-[#1A2530] rounded-xl p-4 mb-4 border border-[#2A4A5A]/30">
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] text-white/40 uppercase tracking-wider font-semibold">Your Monthly Payment</span>
                            </div>
                            {isLoading ? (
                                <div className="flex justify-center py-2">
                                    <Loader2 className="w-4 h-4 animate-spin text-white/30" />
                                </div>
                            ) : subscription ? (
                                <>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="text-white font-bold text-base">{subscription.plan_name ?? 'Plan'}</span>
                                            <span className="bg-red-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">Current</span>
                                        </div>
                                        <span className="text-white font-bold text-lg">{formatAmount(subscription.amount_paise)}</span>
                                    </div>
                                    <p className="text-[10px] text-white/30 mt-1">
                                        Your next billing date is <span className="text-[#E3C804]">{formatDateLong(subscription.expire_date)}</span>
                                    </p>
                                </>
                            ) : (
                                <p className="text-sm text-white/40">No active subscription</p>
                            )}
                        </div>

                        {/* Past Payments */}
                        {isLoadingHistory ? (
                            <div className="flex justify-center py-4">
                                <Loader2 className="w-4 h-4 animate-spin text-white/30" />
                            </div>
                        ) : history.length === 0 ? (
                            <p className="text-xs text-white/30 text-center py-2">No payment history yet.</p>
                        ) : (
                            <div className="space-y-3">
                                {history.map((sub) => (
                                    <div key={sub.id} className="border-t border-[#2A4A5A]/20 pt-3">
                                        <div className="text-[10px] text-white/30 mb-2">{formatDate(sub.created_at)}</div>
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-white font-semibold text-sm">
                                                {sub.plan_id && plansMap[sub.plan_id] ? plansMap[sub.plan_id] : `Plan #${sub.plan_id}`}
                                            </span>
                                            <span className="text-white font-semibold text-sm">
                                                {sub.amount ? `₹${Math.round(sub.amount / 100)}` : '—'}
                                            </span>
                                        </div>
                                        <p className="text-[9px] text-[#E3C804]/70 mb-2">
                                            Billing Duration: {formatDate(sub.start_date)} - {formatDate(sub.expire_date)}
                                        </p>
                                        {FLAGS.invoiceDownload && (
                                            <>
                                                <button
                                                    onClick={() => sub.id && handleDownload(sub.id)}
                                                    disabled={!!(sub.id && invoiceLoading[sub.id])}
                                                    className="flex items-center gap-1.5 text-[#E3C804] text-[10px] font-semibold hover:text-[#E3C804]/80 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    {sub.id && invoiceLoading[sub.id]
                                                        ? <Loader2 className="w-3 h-3 animate-spin" />
                                                        : <Download className="w-3 h-3" />
                                                    }
                                                    {sub.id && invoiceLoading[sub.id] ? 'Loading…' : 'Download Invoice'}
                                                </button>
                                                {sub.id && invoiceError[sub.id] && (
                                                    <p className="text-[9px] text-red-400 mt-1">{invoiceError[sub.id]}</p>
                                                )}
                                            </>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
