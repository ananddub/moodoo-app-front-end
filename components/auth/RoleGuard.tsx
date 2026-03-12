"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface RoleGuardProps {
    children: ReactNode;
    requireAdmin?: boolean;
    fallbackPath?: string;
}

export function RoleGuard({
    children,
    requireAdmin = false,
    fallbackPath = "/dashboard"
}: RoleGuardProps) {
    const { user, isLoading, isAdmin, isAuthenticated } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading) {
            if (!isAuthenticated) {
                router.push("/signin");
            } else if (requireAdmin && !isAdmin) {
                router.push(fallbackPath);
            }
        }
    }, [isLoading, isAuthenticated, isAdmin, requireAdmin, router, fallbackPath]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-[#121214] flex items-center justify-center">
                <Loader2 className="w-8 h-8 text-[#E3C804] animate-spin" />
            </div>
        );
    }

    if (!isAuthenticated || (requireAdmin && !isAdmin)) {
        return null;
    }

    return <>{children}</>;
}
