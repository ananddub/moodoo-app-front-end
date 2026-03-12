"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Suspense } from "react";

function WelcomeContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email") || "your email";

    return (
        <RoleGuard requireAdmin fallbackPath="/dashboard">
            <div className="flex flex-col min-h-screen bg-[#121214] text-white overflow-y-auto outline-none">


                {/* Email Confirmation Banner */}
                <div className="px-6 mb-10">
                    <div className="bg-[#1D1E22] border border-white/5 rounded-full py-2.5 px-5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-[#34A853] animate-pulse" />
                            <span className="text-[11px] text-white/60 font-bold tracking-tight">
                                Confirmed as <span className="text-white">{email}</span>
                            </span>
                        </div>
                        <button onClick={() => router.push("/signup")} className="text-[10px] font-black text-white hover:underline uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full">
                            Change
                        </button>
                    </div>
                </div>

                <div className="flex-1 flex flex-col items-center px-6 max-w-sm mx-auto w-full pb-20">
                    <div className="text-center space-y-4 mb-10">
                        <h1 className="text-3xl font-black text-white tracking-tighter">
                            Setup your Moodoo Workspace
                        </h1>
                        <p className="text-[13px] text-white/40 leading-relaxed font-medium">
                            Moodoo helps you see and manage your moods in real time. It's fast, visual, and empathetic, because your feelings deserve a better interface.
                        </p>
                    </div>

                    {/* Mandala Graphic */}
                    <div className="relative w-64 h-64 mb-12 flex items-center justify-center">
                        <div className="absolute inset-0 bg-[#E3C804]/10 blur-[100px] rounded-full" />
                        <svg width="240" height="240" viewBox="0 0 240 240" fill="none" xmlns="http://www.w3.org/2000/svg" className="opacity-90">
                            {[...Array(32)].map((_, i) => (
                                <ellipse
                                    key={i}
                                    cx="120" cy="120" rx="100" ry="40"
                                    transform={`rotate(${i * (360 / 32)} 120 120)`}
                                    stroke="white"
                                    strokeWidth="0.8"
                                    strokeOpacity={0.15 + (i % 4) * 0.05}
                                />
                            ))}
                        </svg>
                    </div>

                    <div className="w-full space-y-6">
                        <Button
                            onClick={() => router.push("/hub-create")}
                            className="w-full font-black py-9 rounded-2xl bg-[#E3C804] text-black hover:bg-[#E3C804]/90 text-xl transition-all active:scale-[0.98] shadow-2xl shadow-[#E3C804]/20"
                        >
                            Setup Your Workspace
                        </Button>

                        <div className="flex items-start gap-4 px-1 pt-2">
                            <div className="w-6 h-6 rounded bg-[#1D1E22] border border-white/10 mt-0.5 flex items-center justify-center shrink-0">
                                <div className="w-4 h-4 rounded-sm bg-white" />
                            </div>
                            <p className="text-[11px] text-white/30 font-medium leading-relaxed">
                                It's okay to send me updates and insights from Moodoo. I can unsubscribe anytime.
                            </p>
                        </div>
                    </div>

                    <div className="mt-12 mb-10 w-full text-center">
                        <p className="text-[10px] text-white/20 font-bold leading-relaxed px-4">
                            By continuing, you're agreeing to <span className="text-white/40">Moodoo's Terms of Service</span> and <span className="text-white/40">Privacy Policy</span>. We respect your space, learn more in our <span className="text-white/40">Cookies and Data Use policies</span>.
                        </p>
                    </div>

                    <div className="mt-auto w-full">
                        <div className="flex items-center gap-4 mb-6 opacity-20">
                            <div className="flex-1 border-t border-white" />
                            <span className="text-[10px] font-black tracking-[0.3em]">OR</span>
                            <div className="flex-1 border-t border-white" />
                        </div>

                        <div className="bg-[#1D1E22] rounded-3xl p-5 flex items-center justify-between border border-white/5">
                            <p className="text-xs text-white/60 font-bold">
                                Team already on Moodoo?
                            </p>
                            <Button
                                variant="outline"
                                className="border-[#E3C804] text-[#E3C804] text-[10px] font-black px-5 py-4 rounded-xl hover:bg-[#E3C804]/10 transition-transform active:scale-95"
                                onClick={() => router.push("/signup")}
                            >
                                Change Email
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </RoleGuard>
    );
}

export default function WelcomePage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#121214]" />}>
            <WelcomeContent />
        </Suspense>
    );
}
