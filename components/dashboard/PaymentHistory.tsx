"use client";

import React, { useState } from "react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Download, Plus, ChevronRight } from "lucide-react";

// Mock payment data until backend supports this
const MOCK_PAYMENTS = [
    {
        id: 1,
        date: "01/11/2025",
        plan: "Pro Plan",
        amount: "₹100",
        billingDuration: "27/03/2025 - 26/11/25",
        cardLast4: "0000",
        cardDots: "●●●● ●●●● ●●●●",
        isCurrent: false,
    },
    {
        id: 2,
        date: "30/09/2025",
        plan: "Pro Plan",
        amount: "₹100",
        billingDuration: "27/09/2025 - 26/10/125",
        cardLast4: "0000",
        cardDots: "●●●● ●●●● ●●●●",
        isCurrent: false,
    },
    {
        id: 3,
        date: "27/08/2025",
        plan: "Pro Plan",
        amount: "₹100",
        billingDuration: "27/08/2025 - 26/09/25",
        cardLast4: "0000",
        cardDots: "●●●● ●●●● ●●●●",
        isCurrent: false,
    },
];

interface PaymentHistoryProps {
    planName?: string;
    planAmount?: string;
    nextBillingDate?: string;
}

export function PaymentHistory({
    planName = "Pro Plan",
    planAmount = "₹100",
    nextBillingDate = "10th November 2025"
}: PaymentHistoryProps) {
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
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-white font-bold text-base">{planName}</span>
                                    <span className="bg-red-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase">Current</span>
                                </div>
                                <span className="text-white font-bold text-lg">{planAmount}</span>
                            </div>
                            <p className="text-[10px] text-white/30 mt-1">Your next billing date is <span className="text-[#E3C804]">{nextBillingDate}</span></p>
                        </div>

                        {/* Past Payments */}
                        <div className="space-y-3">
                            {MOCK_PAYMENTS.map((payment) => (
                                <div key={payment.id} className="border-t border-[#2A4A5A]/20 pt-3">
                                    <div className="text-[10px] text-white/30 mb-2">{payment.date}</div>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-white font-semibold text-sm">{payment.plan}</span>
                                        <span className="text-white font-semibold text-sm">{payment.amount}</span>
                                    </div>
                                    <p className="text-[9px] text-[#E3C804]/70 mb-1">
                                        Billing Duration: {payment.billingDuration}
                                    </p>
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="flex items-center gap-1">
                                            <div className="flex gap-0.5">
                                                {[...Array(4)].map((_, i) => (
                                                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-red-500" />
                                                ))}
                                            </div>
                                            <span className="text-[10px] text-white/30 ml-1">{payment.cardDots} {payment.cardLast4}</span>
                                        </div>
                                    </div>
                                    <button className="flex items-center gap-1.5 text-[#E3C804] text-[10px] font-semibold hover:text-[#E3C804]/80 transition-colors">
                                        <Download className="w-3 h-3" />
                                        Download Invoice
                                    </button>
                                </div>
                            ))}
                        </div>

                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}
