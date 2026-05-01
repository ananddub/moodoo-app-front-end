"use client";

import Link from "next/link";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { authService } from "@/services/auth";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";

function SigninForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showSignupHint, setShowSignupHint] = useState(false);
    const [isAdminFlow, setIsAdminFlow] = useState(true);
    const [isEmailHovered, setIsEmailHovered] = useState(false);

    useEffect(() => {
        const mode = searchParams.get("mode");
        if (mode === "standard") {
            setIsAdminFlow(false);
        } else if (mode === "admin") {
            setIsAdminFlow(true);
        }
    }, [searchParams]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        setIsLoading(true);
        setError(null);
        setShowSignupHint(false);

        try {
            if (isAdminFlow) {
                await authService.adminSignIn({ email });
            } else {
                await authService.signIn({ email });
            }
            router.push(`/otp?email=${encodeURIComponent(email)}&mode=signin&flow=${isAdminFlow ? 'admin' : 'standard'}`);
        } catch (err: unknown) {
            const axiosErr = err as { response?: { status?: number; data?: { message?: string } } };
            const status = axiosErr?.response?.status;
            const message = axiosErr?.response?.data?.message || "";

            if (message.toLowerCase().includes("otp sent")) {
                router.push(`/otp?email=${encodeURIComponent(email)}&mode=signin&flow=${isAdminFlow ? 'admin' : 'standard'}`);
                return;
            }

            console.error("Login failed", err);

            if (status === 401 || status === 404 || message.toLowerCase().includes("not found")) {
                setError("No account found for this email.");
                setShowSignupHint(true);
            } else {
                setError(message || "Login failed.");
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#121214]">
            {/* Logo Center Hero */}
            <div className="flex flex-col items-center justify-center py-12">
                <Logo size="xl" className="mb-4" />
                <h3 className="text-2xl font-black text-white tracking-tight">
                    {isAdminFlow ? "Login as an Admin" : "Login as a Standard User"}
                </h3>
            </div>

            <div className="flex-1 max-w-sm mx-auto w-full px-6 flex flex-col">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className={cn("space-y-2 transition-all duration-300", isEmailHovered && isAdminFlow && "mb-24")}>
                        <label htmlFor="email" className="block text-sm font-bold text-white/50 pl-1 uppercase tracking-wide text-[10px]">
                            Email Address
                        </label>
                        <div className="relative group">
                            <div
                                className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-1 -ml-1 cursor-pointer"
                                onMouseEnter={() => setIsEmailHovered(true)}
                                onMouseLeave={() => setIsEmailHovered(false)}
                            >
                                <Mail className={cn(
                                    "w-5 h-5 transition-colors",
                                    error ? "text-red-500" : "text-white/20 group-focus-within:text-[#E3C804]"
                                )} />
                            </div>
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
                                    error && "border-red-500/50 bg-red-500/5"
                                )}
                            />
                            {isEmailHovered && isAdminFlow && (
                                <div className="absolute top-full left-0 mt-3 w-full z-50 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <div 
                                        className="absolute bg-[#1D1E22] border-t border-l border-white/5" 
                                        style={{ 
                                            width: '14px', 
                                            height: '14px', 
                                            top: '-7px', 
                                            left: '32px', 
                                            transform: 'rotate(45deg)',
                                            borderRadius: '2px',
                                            zIndex: 0
                                        }}
                                    />
                                    <div className="relative z-10 bg-[#1D1E22] border border-white/5 rounded-2xl p-5 shadow-xl">
                                        <p className="text-xs text-white/50 leading-relaxed font-semibold">
                                            Using your work email will make it easier for your to connect with your coworkers.
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {error && (
                        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-sm">
                            <p className="text-red-400 font-semibold">{error}</p>
                            {showSignupHint && (
                                <Link
                                    href={`/signup?email=${encodeURIComponent(email)}`}
                                    className="text-[#E3C804] mt-1 inline-block hover:underline text-xs font-bold"
                                >
                                    Create an account →
                                </Link>
                            )}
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
                        <span className="px-4 bg-[#121214] text-white/20 tracking-[0.8em] font-black">OR</span>
                    </div>
                </div>

                <div className="flex gap-4 pb-12">
                    <Button
                        variant="outline"
                        className="flex-1 flex gap-2 py-8 rounded-2xl font-black bg-[#1D1E22] text-white border border-white/5 hover:bg-[#2A2B2E] text-[11px] px-2 active:scale-95 transition-transform"
                    >
                        <Image src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" width={18} height={18} />
                        Google Sign in
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() => {
                            const newMode = isAdminFlow ? "standard" : "admin";
                            router.push(`/signin?mode=${newMode}`);
                            setEmail("");
                        }}
                        className="flex-1 py-8 rounded-2xl font-black bg-[#1D1E22] text-white border border-white/5 hover:bg-[#2A2B2E] text-[11px] px-2 active:scale-95 transition-transform leading-tight"
                    >
                        {isAdminFlow ? "Login as a Standard User" : "Login as an Admin"}
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default function SigninPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#121214]" />}>
            <SigninForm />
        </Suspense>
    );
}
