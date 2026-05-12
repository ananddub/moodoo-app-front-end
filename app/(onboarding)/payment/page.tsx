"use client";

import { ArrowLeft, CreditCard, Landmark, Loader2, MapPin, Calendar, KeyRound, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams, notFound } from "next/navigation";
import { useState, Suspense } from "react";
import { subscriptionService } from "@/services/subscriptions";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { FLAGS } from "@/lib/feature-flags";

const BANKS = [
    { code: "HDFC", name: "HDFC Bank" },
    { code: "ICIC", name: "ICICI Bank" },
    { code: "SBIN", name: "State Bank of India" },
    { code: "UTIB", name: "Axis Bank" },
    { code: "KKBK", name: "Kotak Mahindra Bank" },
    { code: "PUNB", name: "Punjab National Bank" },
];

function loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
        if (typeof window === "undefined") return resolve(false);
        if ((window as any).Razorpay) return resolve(true);
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

type PaymentMethod = "card" | "googlepay" | "bank";

function PaymentPageContent() {
    if (!FLAGS.payment) notFound();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { currentWorkspace } = useWorkspace();
    const { user } = useAuth();

    const planId = searchParams.get("planId");
    const planName = searchParams.get("planName") ?? "Selected Plan";

    const [method, setMethod] = useState<PaymentMethod>("card");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Card fields
    const [cardNumber, setCardNumber] = useState("");
    const [expDate, setExpDate] = useState("");
    const [cvv, setCvv] = useState("");
    const [cardName, setCardName] = useState("");
    const [country, setCountry] = useState("India");

    // Google Pay / UPI field
    const [upiId, setUpiId] = useState("");

    // Bank field
    const [bank, setBank] = useState(BANKS[0].code);

    const formatCardNumber = (val: string) =>
        val.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

    const formatExpDate = (val: string) => {
        const digits = val.replace(/\D/g, "").slice(0, 4);
        return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    };

    const handleSubscribe = async () => {
        if (!currentWorkspace?.id || !planId) {
            setError("Workspace or plan not found. Please go back and try again.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            // Step 1: Create subscription — backend creates Razorpay order
            const subRes = await subscriptionService.createSubscription({
                workspace_id: currentWorkspace.id,
                plan_id: Number(planId),
                max_users: (currentWorkspace.stats?.accepted_members ?? 0) + (currentWorkspace.stats?.pending_members ?? 0) || 1,
            });

            if (!subRes.successfully || !subRes.data) {
                throw new Error(subRes.message ?? "Failed to create subscription");
            }

            const subscription = subRes.data;

            // Free plan — no payment needed
            if (!subscription.rzp_order_id) {
                router.push("/dashboard");
                return;
            }

            // Step 2: Load Razorpay.js
            const loaded = await loadRazorpayScript();
            if (!loaded) throw new Error("Payment gateway could not be loaded. Check your internet connection.");

            // Step 3: Init Razorpay Custom Checkout (no popup)
            const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
            if (!razorpayKey) {
                throw new Error("Payment is not configured — missing NEXT_PUBLIC_RAZORPAY_KEY_ID. Contact support.");
            }
            const rzp = new (window as any).Razorpay({ key: razorpayKey });

            // Step 4: Listen for result BEFORE calling createPayment
            rzp.on("payment.success", async (response: {
                razorpay_payment_id: string;
                razorpay_order_id: string;
                razorpay_signature: string;
            }) => {
                try {
                    await subscriptionService.verifyPayment(subscription.id!, {
                        subscription_id: subscription.id!,
                        rzp_order_id: response.razorpay_order_id,
                        rzp_payment_id: response.razorpay_payment_id,
                        rzp_signature: response.razorpay_signature,
                    });
                    router.push("/dashboard");
                } catch {
                    setError("Payment verified by Razorpay but confirmation failed. Please contact support.");
                    setIsLoading(false);
                }
            });

            rzp.on("payment.error", (response: { error: { description: string } }) => {
                setError(response.error?.description ?? "Payment failed. Please try again.");
                setIsLoading(false);
            });

            // Step 5: Build payment data for the selected method
            const base = {
                amount: subscription.amount,
                currency: "INR",
                order_id: subscription.rzp_order_id,
                email: user?.email ?? "",
                contact: "",
            };

            if (method === "card") {
                const [expMonth, expYear] = expDate.split("/");
                rzp.createPayment({
                    ...base,
                    method: "card",
                    "card[number]": cardNumber.replace(/\s/g, ""),
                    "card[name]": cardName,
                    "card[expiry_month]": expMonth,
                    "card[expiry_year]": expYear,
                    "card[cvv]": cvv,
                });
            } else if (method === "googlepay") {
                rzp.createPayment({
                    ...base,
                    method: "upi",
                    vpa: upiId,
                });
            } else {
                rzp.createPayment({
                    ...base,
                    method: "netbanking",
                    bank,
                });
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Payment failed. Please try again.");
            setIsLoading(false);
        }
    };

    return (
        <div className="flex h-dvh flex-col bg-[#121212] text-white overflow-hidden">

            {/* Header */}
            <div className="h-[72px] flex items-center justify-between px-4 border-b border-[#383838] shrink-0">
                <button onClick={() => router.back()} className="w-10 h-10 flex items-center justify-center rounded-lg">
                    <ArrowLeft className="w-4 h-4 text-white" />
                </button>
                <span className="text-[16px] font-bold text-white tracking-[-0.02em]">Add Payment Method</span>
                <div className="w-10" />
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-2 min-w-0">

                {/* ── Card ── */}
                <button onClick={() => setMethod("card")} className="w-full flex items-center gap-3 py-4">
                    <Radio active={method === "card"} />
                    <CreditCard className="w-5 h-5 text-white shrink-0" />
                    <span className="text-[16px] font-semibold text-white tracking-[-0.02em]">Card Number</span>
                </button>

                {method === "card" && (
                    <div className="space-y-3 pb-3">
                        <div>
                            <label className="block text-[12px] font-medium text-white/60 mb-1.5">Card Number</label>
                            <FieldWrap>
                                <CreditCard className="w-4 h-4 text-white/30 shrink-0" />
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="0000 0000 0000 0000"
                                    value={cardNumber}
                                    onChange={e => setCardNumber(formatCardNumber(e.target.value))}
                                    className="flex-1 min-w-0 bg-transparent outline-none text-[14px] text-white placeholder:text-white/20"
                                />
                            </FieldWrap>
                        </div>

                        <div className="flex gap-3">
                            <div className="flex-1 min-w-0">
                                <label className="block text-[12px] font-medium text-white/60 mb-1.5">Exp. Date</label>
                                <FieldWrap>
                                    <Calendar className="w-4 h-4 text-white/30 shrink-0" />
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="00/00"
                                        value={expDate}
                                        onChange={e => setExpDate(formatExpDate(e.target.value))}
                                        className="flex-1 min-w-0 bg-transparent outline-none text-[14px] text-white placeholder:text-white/20"
                                    />
                                </FieldWrap>
                            </div>
                            <div className="flex-1 min-w-0">
                                <label className="block text-[12px] font-medium text-white/60 mb-1.5">CVV</label>
                                <FieldWrap>
                                    <KeyRound className="w-4 h-4 text-white/30 shrink-0" />
                                    <input
                                        type="password"
                                        inputMode="numeric"
                                        placeholder="000"
                                        maxLength={4}
                                        value={cvv}
                                        onChange={e => setCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                                        className="flex-1 min-w-0 bg-transparent outline-none text-[14px] text-white placeholder:text-white/20"
                                    />
                                </FieldWrap>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[12px] font-medium text-white/60 mb-1.5">Cardholder Name</label>
                            <FieldWrap>
                                <User className="w-4 h-4 text-white/30 shrink-0" />
                                <input
                                    type="text"
                                    placeholder="Full name on Card"
                                    value={cardName}
                                    onChange={e => setCardName(e.target.value)}
                                    className="flex-1 min-w-0 bg-transparent outline-none text-[14px] text-white placeholder:text-white/20"
                                />
                            </FieldWrap>
                        </div>

                        <div>
                            <label className="block text-[12px] font-medium text-white/60 mb-1.5">Country or Region</label>
                            <FieldWrap>
                                <MapPin className="w-4 h-4 text-white/30 shrink-0" />
                                <select
                                    value={country}
                                    onChange={e => setCountry(e.target.value)}
                                    className="flex-1 min-w-0 bg-transparent outline-none text-[14px] text-white appearance-none cursor-pointer"
                                >
                                    <option value="India" className="bg-[#1E1E1E]">India</option>
                                    <option value="United States" className="bg-[#1E1E1E]">United States</option>
                                    <option value="United Kingdom" className="bg-[#1E1E1E]">United Kingdom</option>
                                    <option value="Canada" className="bg-[#1E1E1E]">Canada</option>
                                    <option value="Australia" className="bg-[#1E1E1E]">Australia</option>
                                </select>
                                <ArrowLeft className="w-4 h-4 text-white/30 shrink-0 -rotate-90" />
                            </FieldWrap>
                        </div>
                    </div>
                )}

                <Divider />

                {/* ── Google Pay ── */}
                <button onClick={() => setMethod("googlepay")} className="w-full flex items-center gap-3 py-4">
                    <Radio active={method === "googlepay"} />
                    <span className="text-[11px] font-black bg-white text-black px-1.5 py-0.5 rounded shrink-0">G Pay</span>
                    <span className="text-[16px] font-semibold text-white tracking-[-0.02em]">Google Pay</span>
                </button>

                {method === "googlepay" && (
                    <div className="pb-3">
                        <label className="block text-[12px] font-medium text-white/60 mb-1.5">UPI ID</label>
                        <FieldWrap>
                            <span className="text-[12px] text-white/30 shrink-0">@</span>
                            <input
                                type="text"
                                placeholder="yourname@okicici"
                                value={upiId}
                                onChange={e => setUpiId(e.target.value)}
                                className="flex-1 min-w-0 bg-transparent outline-none text-[14px] text-white placeholder:text-white/20"
                            />
                        </FieldWrap>
                    </div>
                )}

                <Divider />

                {/* ── Bank ── */}
                <button onClick={() => setMethod("bank")} className="w-full flex items-center gap-3 py-4">
                    <Radio active={method === "bank"} />
                    <Landmark className="w-5 h-5 text-white shrink-0" />
                    <span className="text-[16px] font-semibold text-white tracking-[-0.02em]">Bank</span>
                </button>

                {method === "bank" && (
                    <div className="pb-3">
                        <label className="block text-[12px] font-medium text-white/60 mb-1.5">Select Bank</label>
                        <FieldWrap>
                            <Landmark className="w-4 h-4 text-white/30 shrink-0" />
                            <select
                                value={bank}
                                onChange={e => setBank(e.target.value)}
                                className="flex-1 min-w-0 bg-transparent outline-none text-[14px] text-white appearance-none cursor-pointer"
                            >
                                {BANKS.map(b => (
                                    <option key={b.code} value={b.code} className="bg-[#1E1E1E]">{b.name}</option>
                                ))}
                            </select>
                            <ArrowLeft className="w-4 h-4 text-white/30 shrink-0 -rotate-90" />
                        </FieldWrap>
                    </div>
                )}

            </div>

            {/* Error */}
            {error && (
                <div className="mx-4 mb-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-[13px] text-center">
                    {error}
                </div>
            )}

            {/* CTA */}
            <div className="px-4 pb-6 pt-3 shrink-0 border-t border-[#383838]">
                <Button
                    onClick={handleSubscribe}
                    disabled={isLoading}
                    className={cn(
                        "w-full h-[56px] rounded-2xl text-[18px] font-bold tracking-[-0.02em] transition-all active:scale-[0.98]",
                        "bg-[#E3C804] text-[#121212] hover:bg-[#E3C804]/90 disabled:opacity-50"
                    )}
                >
                    {isLoading ? <Loader2 className="animate-spin" /> : "Subscribe Now"}
                </Button>
            </div>
        </div>
    );
}

function Radio({ active }: { active: boolean }) {
    return (
        <div className={cn(
            "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
            active ? "border-white bg-white" : "border-white/40 bg-transparent"
        )}>
            {active && <div className="w-2 h-2 rounded-full bg-[#121212]" />}
        </div>
    );
}

function FieldWrap({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex items-center h-[52px] bg-[#1E1E1E] rounded-xl px-4 gap-3 border border-[#2A2A2A] min-w-0">
            {children}
        </div>
    );
}

function Divider() {
    return <div className="h-px bg-white/8" />;
}

export default function PaymentPage() {
    return (
        <Suspense fallback={
            <div className="flex h-dvh bg-[#121212] items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-white/30" />
            </div>
        }>
            <PaymentPageContent />
        </Suspense>
    );
}
