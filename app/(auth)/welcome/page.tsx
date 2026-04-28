"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { Suspense } from "react";
import Image from "next/image";
import { Check } from "lucide-react";

function WelcomeContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email") || "your email";
    const [updates, setUpdates] = useState(false);

    return (
        <RoleGuard requireAdmin fallbackPath="/dashboard">
            <div className="flex flex-col flex-1 bg-[#121212] text-white overflow-hidden">

                {/* Email badge */}
                <div className="flex justify-center pt-6 px-4 shrink-0">
                    <div className="flex items-center gap-1.5 bg-[#2C2C2C] rounded-full px-3 py-1 h-[22px]">
                        <span className="w-[6px] h-[6px] rounded-full bg-[#09D07D] shrink-0" />
                        <span className="text-[12px] font-medium text-[#09D07D] tracking-[-0.02em] leading-none">
                            Confirmed as {email}
                        </span>
                        <button
                            onClick={() => router.push("/signup")}
                            className="text-[12px] font-bold text-white tracking-[-0.02em] leading-none"
                        >
                            Change
                        </button>
                    </div>
                </div>

                {/* Title */}
                <div className="text-center mt-8 px-4 shrink-0">
                    <h1 className="text-[24px] font-semibold text-white tracking-[-0.02em] leading-[33px]">
                        Setup your Moodoo Workspace
                    </h1>
                </div>

                {/* Description */}
                <div className="text-center mt-3 px-4 shrink-0">
                    <p className="text-[12px] font-normal text-white/80 leading-[16px] tracking-[-0.02em]">
                        Moodoo helps you see and manage your moods in real time. It&apos;s fast, visual, and empathetic, because your feelings deserve a better interface.
                    </p>
                </div>

                {/* Mandala — fills remaining vertical space */}
                <div className="flex-1 flex items-center justify-center min-h-0 py-4">
                    <Image
                        src="/mandala.svg"
                        alt="Moodoo"
                        width={268}
                        height={268}
                        className="w-auto max-h-full"
                        style={{ maxHeight: "268px" }}
                    />
                </div>

                {/* Bottom actions */}
                <div className="px-4 pb-6 shrink-0 space-y-4">

                    {/* CTA button */}
                    <Button
                        onClick={() => router.push("/hub-create")}
                        className="w-full h-[56px] rounded-lg bg-[#E3C804] text-[#121212] hover:bg-[#E3C804]/90 text-[18px] font-bold tracking-[-0.02em] transition-all active:scale-[0.98]"
                    >
                        Setup Your Workspace
                    </Button>

                    {/* Checkbox + consent */}
                    <button
                        onClick={() => setUpdates(v => !v)}
                        className="flex items-start gap-2 text-left"
                    >
                        <div className={`w-6 h-6 rounded flex items-center justify-center shrink-0 mt-0.5 transition-colors ${updates ? "bg-[#E3C804]" : "bg-[#C1C1C1]"}`}>
                            {updates && <Check className="w-3.5 h-3.5 text-black" strokeWidth={3} />}
                        </div>
                        <p className="text-[12px] font-normal text-white/80 leading-[16px] tracking-[-0.02em]">
                            It&apos;s okay to send me updates and insights from Moodoo. I can unsubscribe anytime.
                        </p>
                    </button>

                    {/* Legal */}
                    <p className="text-[12px] font-normal text-white/80 leading-[16px] tracking-[-0.02em]">
                        By continuing, you&apos;re agreeing to{" "}
                        <span className="font-bold">Moodoo&apos;s Terms of Service</span> and{" "}
                        <span className="font-bold">Privacy Policy</span>. We respect your space, learn more in our{" "}
                        <span className="font-bold">Cookies and Data Use policies</span>.
                    </p>

                    {/* OR divider */}
                    <div className="flex items-center gap-2">
                        <div className="flex-1 h-px bg-white/10" />
                        <span className="text-[14px] font-normal text-white/40 tracking-[-0.02em]">OR</span>
                        <div className="flex-1 h-px bg-white/10" />
                    </div>

                    {/* Team card */}
                    <div className="flex items-center justify-between bg-[#2C2C2C] rounded-lg px-[18px] py-3 h-16">
                        <p className="text-[12px] font-normal text-white/80 tracking-[-0.02em]">
                            Team already on Moodoo?
                        </p>
                        <button
                            onClick={() => router.push("/signup")}
                            className="h-10 px-4 bg-[#1E1E1E] border border-[#E3C804] rounded text-[14px] font-bold text-[#E3C804] tracking-[-0.02em] active:scale-95 transition-transform"
                        >
                            Change Email
                        </button>
                    </div>

                </div>
            </div>
        </RoleGuard>
    );
}

export default function WelcomePage() {
    return (
        <Suspense fallback={<div className="flex-1 bg-[#121212]" />}>
            <WelcomeContent />
        </Suspense>
    );
}
