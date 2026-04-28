"use client";

import { Suspense, useState, useRef, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { Loader2, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { authService } from "@/services/auth";
import { workspaceService } from "@/services/workspace";

function OtpContent() {
    const { verifyOtp } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const email = searchParams.get("email") || "";
    const [otp, setOtp] = useState(["", "", "", "", "", ""]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [timeLeft, setTimeLeft] = useState(24);

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    useEffect(() => {
        if (timeLeft > 0) {
            const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [timeLeft]);

    const isOtpComplete = otp.every(digit => digit !== "");

    const handleChange = (element: HTMLInputElement, index: number) => {
        const value = element.value.toUpperCase(); // Force uppercase for alpha-numeric
        if (value.length > 1) {
            const pasted = value.split("").slice(0, 6);
            const newOtp = [...otp];
            pasted.forEach((char, i) => {
                newOtp[i] = char;
            });
            setOtp(newOtp);
            inputRefs.current[Math.min(pasted.length, 5)]?.focus();
            return;
        }

        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);
        if (value !== "" && index < 5) inputRefs.current[index + 1]?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === "Backspace" && index > 0 && otp[index] === "") {
            inputRefs.current[index - 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
        if (!pasted) return;
        const newOtp = [...otp];
        pasted.split("").forEach((char, i) => { newOtp[i] = char; });
        setOtp(newOtp);
        inputRefs.current[Math.min(pasted.length - 1, 5)]?.focus();
    };

    const [isResending, setIsResending] = useState(false);

    const handleResend = async () => {
        if (timeLeft > 0 || isResending) return;

        setIsResending(true);
        setError(null);
        try {
            const mode = searchParams.get("mode");
            const flow = searchParams.get("flow");
            const isAdmin = flow === "admin";

            if (mode === "signup") {
                await authService.signUp({
                    email,
                    name: email.split('@')[0],
                    is_admin: isAdmin
                });
            } else {
                if (isAdmin) {
                    await authService.adminSignIn({ email });
                } else {
                    await authService.signIn({ email });
                }
            }

            setTimeLeft(60); // Reset timer to 60 seconds after resend
            setOtp(["", "", "", "", "", ""]);
            inputRefs.current[0]?.focus();
        } catch (error: any) {
            console.error("Resend OTP failed", error);
            setError("Failed to resend OTP. Please try again.");
        } finally {
            setIsResending(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const otpValue = otp.join("");
        if (otpValue.length !== 6) return;

        setIsLoading(true);
        setError(null);
        try {
            await verifyOtp(email, otpValue);

            // Flow Check: Is user in any workspace?
            const wsResponse = await workspaceService.listWorkspaces();
            const hasWorkspace = wsResponse.successfully && wsResponse.data && wsResponse.data.length > 0;

            const flow = searchParams.get("flow");
            const isAdmin = flow === "admin";

            if (!isAdmin && !hasWorkspace) {
                // Flow 4: New User Signup Flow No Invitation Yet
                setError("You’re not part of any workspace yet. Please ask your admin to invite you");
                return;
            }

            if (hasWorkspace) {
                if (isAdmin) {
                    router.push("/dashboard");
                } else {
                    router.push(`/pending-invite?email=${encodeURIComponent(email)}`);
                }
                return;
            }

            if (isAdmin) {
                router.push("/welcome");
            } else {
                // This case handles a non-admin reaching this point without a workspace, 
                // but the guard above should have caught it. Redirect to signup just in case.
                router.push("/signup");
            }
        } catch (error: any) {
            console.error("OTP Verification failed", error);
            setError("OTP code didn't match. Try Again");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen px-6 pt-24 bg-[#121214]">
            <div className="flex-1 flex flex-col items-center max-w-sm mx-auto w-full">

                <div className="mb-14 text-center space-y-4">
                    <h2 className="text-3xl font-black text-white tracking-tight">
                        We've emailed you an OTP
                    </h2>
                    <p className="text-white/40 text-[11px] leading-relaxed max-w-[280px] mx-auto font-medium">
                        we sent an email to <span className="text-white font-bold">{email}</span>. Enter the code here.<br />
                        If you don't see the email, check your spam or junk folder
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="w-full">
                    <div className="flex justify-between gap-2.5 mb-12">
                        {otp.map((data, index) => (
                            <input
                                key={index}
                                ref={(el) => { inputRefs.current[index] = el }}
                                type="text"
                                inputMode="numeric"
                                maxLength={1}
                                value={data}
                                onChange={(e) => handleChange(e.target, index)}
                                onKeyDown={(e) => handleKeyDown(e, index)}
                                onPaste={handlePaste}
                                className={cn(
                                    "w-full aspect-[4/5] text-center text-xl font-black rounded-2xl bg-[#1D1E22] transition-all",
                                    "border border-white/5 focus:border-[#E3C804]/30 focus:bg-[#25262B] text-white outline-none",
                                    data && "border-white/10"
                                )}
                            />
                        ))}
                    </div>

                    {error && (
                        <div className="bg-[#EB4335]/20 border border-[#EB4335]/30 rounded-xl p-4 flex items-start gap-3 animate-in fade-in slide-in-from-top-1 mb-8">
                            <div className="bg-[#EB4335] rounded-full p-1 mt-0.5 shrink-0">
                                <XCircle className="w-4 h-4 text-white" />
                            </div>
                            <p className="text-sm text-white leading-tight font-medium">
                                {error}
                            </p>
                        </div>
                    )}

                    <div className="space-y-8">
                        <Button
                            type="submit"
                            disabled={isLoading || !isOtpComplete}
                            className={cn(
                                "w-full font-black py-8 rounded-2xl text-lg transition-all active:scale-[0.98] tracking-tight",
                                isOtpComplete
                                    ? "bg-[#E3C804] text-black hover:bg-[#E3C804]/90 shadow-xl shadow-[#E3C804]/5"
                                    : "bg-[#4A4736] text-black/30 cursor-not-allowed opacity-100"
                            )}
                        >
                            {isLoading ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : "Confirm OTP"}
                        </Button>

                        <div className="text-center">
                            <p className="text-[11px] text-white/40 font-bold uppercase tracking-[0.1em] flex items-center justify-center gap-1">
                                Can't find code?
                                <button
                                    type="button"
                                    onClick={handleResend}
                                    disabled={timeLeft > 0 || isResending}
                                    className={cn(
                                        "transition-all",
                                        timeLeft > 0 || isResending
                                            ? "text-white/40 cursor-default"
                                            : "text-[#E3C804] hover:text-[#E3C804]/80 underline underline-offset-4"
                                    )}
                                >
                                    {isResending ? (
                                        "Resending..."
                                    ) : timeLeft > 0 ? (
                                        `Resend in ${timeLeft} secs`
                                    ) : (
                                        "Resend Now"
                                    )}
                                </button>
                            </p>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default function OtpPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-[#121214]" />}>
            <OtpContent />
        </Suspense>
    );
}
