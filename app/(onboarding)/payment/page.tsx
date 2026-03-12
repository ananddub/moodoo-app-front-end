"use client";

import { ArrowLeft, CreditCard, ShieldCheck, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

export default function PaymentPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [method, setMethod] = useState("card");

    const handlePayment = async () => {
        setIsLoading(true);
        // Simulate payment processing
        setTimeout(() => {
            setIsLoading(false);
            router.push("/dashboard");
        }, 2000);
    };

    return (
        <div className="flex min-h-screen flex-col bg-[#121214] text-white">
            {/* Header */}
            <div className="p-6 flex justify-between items-center border-b border-white/5">
                <button onClick={() => router.back()} className="rounded-full p-2 hover:bg-white/5 text-white/60 hover:text-white transition-colors">
                    <ArrowLeft className="w-6 h-6" />
                </button>
                <div className="flex flex-col items-center">
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#E3C804] mb-0.5">Secure Checkout</span>
                    <span className="text-xs font-bold text-white/40">Step 5 of 5</span>
                </div>
                <div className="w-10" />
            </div>

            <div className="flex-1 max-w-sm mx-auto w-full p-6 flex flex-col justify-center">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-black tracking-tighter mb-4">Payment Method</h1>
                    <p className="text-white/40 text-sm font-medium">
                        Secure your workspace with a flexible payment method.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                    <button
                        onClick={() => setMethod("card")}
                        className={cn(
                            "flex flex-col items-center gap-3 p-6 rounded-3xl border-2 transition-all",
                            method === "card"
                                ? "bg-[#1D1E22] border-[#E3C804] text-[#E3C804]"
                                : "bg-[#16171B] border-white/5 text-white/40 hover:border-white/10"
                        )}
                    >
                        <CreditCard className="w-6 h-6" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Card</span>
                    </button>
                    <button
                        onClick={() => setMethod("wallet")}
                        className={cn(
                            "flex flex-col items-center gap-3 p-6 rounded-3xl border-2 transition-all",
                            method === "wallet"
                                ? "bg-[#1D1E22] border-[#E3C804] text-[#E3C804]"
                                : "bg-[#16171B] border-white/5 text-white/40 hover:border-white/10"
                        )}
                    >
                        <Wallet className="w-6 h-6" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Wallet</span>
                    </button>
                </div>

                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-1">Card Number</label>
                        <div className="relative">
                            <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/20" />
                            <Input
                                placeholder="0000 0000 0000 0000"
                                className="bg-[#1D1E22] border-white/5 rounded-2xl py-8 pl-12 text-white placeholder:text-white/10 font-bold tracking-widest"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-1">Expiry</label>
                            <Input placeholder="MM/YY" className="bg-[#1D1E22] border-white/5 rounded-2xl py-8 text-center text-white placeholder:text-white/10 font-bold tracking-widest" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-white/30 uppercase tracking-widest ml-1">CVC</label>
                            <Input placeholder="123" className="bg-[#1D1E22] border-white/5 rounded-2xl py-8 text-center text-white placeholder:text-white/10 font-bold tracking-widest" />
                        </div>
                    </div>
                </div>

                <div className="mt-12 space-y-4">
                    <Button
                        onClick={handlePayment}
                        disabled={isLoading}
                        className="w-full font-black py-9 rounded-2xl bg-[#E3C804] text-black hover:bg-[#E3C804]/90 text-xl transition-all active:scale-[0.98] shadow-2xl shadow-[#E3C804]/20"
                    >
                        {isLoading ? "Processing..." : "Complete Setup"}
                    </Button>

                    <div className="flex items-center justify-center gap-2 text-white/20">
                        <ShieldCheck className="w-4 h-4" />
                        <span className="text-[9px] font-black uppercase tracking-widest">Secured by Stripe Bank Encryption</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
