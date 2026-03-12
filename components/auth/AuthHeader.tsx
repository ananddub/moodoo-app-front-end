"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function AuthHeaderContent() {
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const isSignup = pathname === "/signup";
    const flow = searchParams.get("flow") || searchParams.get("mode");
    const isAdmin = flow === "admin";

    return (
        <header className="flex items-center justify-between p-6 w-full sticky top-0 z-50 bg-[#121214]">
            <Link href="/" className="select-none">
                <h1 className="text-xl font-black tracking-tighter text-white">
                    moo.doo
                </h1>
            </Link>

            <div className="text-right">
                <p className="text-[10px] text-white/40 uppercase tracking-widest font-extrabold mb-0.5">
                    {isSignup ? "Existing Account?" : "New Account?"}
                </p>
                <Link
                    href={isSignup
                        ? (isAdmin ? "/signin?mode=admin" : "/signin?mode=standard")
                        : (isAdmin ? "/signup?mode=admin" : "/signup?mode=standard")
                    }
                    className="text-xs font-bold text-white hover:text-[#E3C804] transition-colors"
                >
                    {isSignup
                        ? (isAdmin ? "Login as an Admin" : "Login as a Standard User")
                        : (isAdmin ? "Signup as an Admin" : "Signup as a Standard User")
                    }
                </Link>
            </div>
        </header>
    );
}

export function AuthHeader() {
    return (
        <Suspense fallback={<header className="h-20 bg-[#121214]" />}>
            <AuthHeaderContent />
        </Suspense>
    );
}
