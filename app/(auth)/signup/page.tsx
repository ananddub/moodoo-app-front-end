"use client";

import { Suspense, useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, XCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { authService } from "@/services/auth";
import { cn } from "@/lib/utils";

function SignupForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialEmail = searchParams.get("email") || "";
    const [email, setEmail] = useState(initialEmail);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isAdminFlow, setIsAdminFlow] = useState(true);

    useEffect(() => {
        const mode = searchParams.get("mode");
        if (mode === "standard") {
            setIsAdminFlow(false);
        } else if (mode === "admin") {
            setIsAdminFlow(true);
        }
    }, [searchParams]);

    useEffect(() => {
        if (initialEmail) {
            setEmail(initialEmail);
        }
    }, [initialEmail]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        setIsLoading(true);
        setError(null);
        try {
            await authService.signUp({
                email,
                name: email.split('@')[0],
                is_admin: isAdminFlow
            });
            router.push(`/otp?email=${encodeURIComponent(email)}&mode=signup&flow=${isAdminFlow ? 'admin' : 'standard'}`);
        } catch (error: any) {
            console.error("Signup failed", error);
            setError(error?.response?.data?.message || "Signup failed. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#121214]">
            {/* Logo Center Hero */}
            <div className="flex flex-col items-center justify-center py-16">
                <h2 className="text-5xl font-black tracking-tighter text-white select-none mb-4">
                    moo.doo
                </h2>
                <h3 className="text-2xl font-black text-white tracking-tight">
                    Signup as {isAdminFlow ? "an Admin" : "a standard user"}
                </h3>
            </div>

            <div className="flex-1 max-w-sm mx-auto w-full px-6 flex flex-col">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label htmlFor="email" className="block text-sm font-bold text-white/50 pl-1 uppercase tracking-wide text-[10px]">
                            Email Address
                        </label>
                        <div className="relative group">
                            <Mail className={cn(
                                "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors",
                                error ? "text-[#EB4335]" : "text-white/20 group-focus-within:text-[#E3C804]"
                            )} />
                            <Input
                                id="email"
                                type="email"
                                placeholder="olivia@idealoftstudio.com"
                                required
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    setError(null);
                                }}
                                className={cn(
                                    "w-full pl-12 pr-10 py-8 rounded-2xl bg-[#1D1E22] placeholder:text-white/10 outline-none transition-all",
                                    "border border-white/5 focus:border-[#E3C804]/30 focus:bg-[#25262B] focus:ring-0 text-white font-medium",
                                    error && "border-[#EB4335]/50 bg-[#EB4335]/5"
                                )}
                            />
                        </div>
                        {email && !error && isAdminFlow && (
                            <div className="bg-[#1D1E22] border border-white/5 rounded-2xl p-5 mt-3 animate-in fade-in slide-in-from-top-2 duration-300">
                                <p className="text-xs text-white/50 leading-relaxed font-semibold">
                                    Using your work email will make it easier for your to connect with your coworkers.
                                </p>
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="bg-[#EB4335]/20 border border-[#EB4335]/30 rounded-xl p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-1">
                            <div className="bg-[#EB4335] rounded-full p-1 mt-0.5 shrink-0">
                                <XCircle className="w-4 h-4 text-white" />
                            </div>
                            <p className="text-sm text-white leading-tight font-medium">
                                {error}
                            </p>
                        </div>
                    )}

                    <Button
                        type="submit"
                        disabled={isLoading || !email}
                        className={cn(
                            "w-full font-black py-8 rounded-2xl text-lg transition-all active:scale-[0.98] tracking-tight",
                            email
                                ? "bg-[#E3C804] text-black hover:bg-[#E3C804]/90"
                                : "bg-[#4A4736] text-black/30 cursor-not-allowed opacity-100"
                        )}
                    >
                        {isLoading ? "Checking..." : "Next"}
                    </Button>
                </form>

                <div className="my-10 relative">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/5"></div>
                    </div>
                    <div className="relative flex justify-center text-[10px] uppercase">
                        <span className="px-4 bg-[#121214] text-white/20 tracking-[0.3em] font-black">OR</span>
                    </div>
                </div>

                <div className="flex gap-4 pb-12">
                    <Button
                        variant="outline"
                        className="flex-1 flex gap-2 py-8 rounded-2xl font-black bg-[#1D1E22] text-white border border-white/5 hover:bg-[#2A2B2E] text-[11px] px-2 active:scale-95 transition-transform"
                    >
                        <Image src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" width={18} height={18} />
                        Google Sign up
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => {
                            const newMode = isAdminFlow ? "standard" : "admin";
                            router.push(`/signup?mode=${newMode}`);
                            setEmail("");
                        }}
                        className="flex-1 py-8 rounded-2xl font-black bg-[#1D1E22] text-white border border-white/5 hover:bg-[#2A2B2E] text-[11px] px-2 active:scale-95 transition-transform leading-tight"
                    >
                        Signup as {isAdminFlow ? "Standard User" : "an Admin"}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function SignupPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#121214]" />}>
            <SignupForm />
        </Suspense>
    );
}
