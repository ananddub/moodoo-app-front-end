"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { UserProfile } from "@/types/api";
import { authService } from "@/services/auth";
import { useRouter } from "next/navigation";

interface AuthContextType {
    user: UserProfile | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    isAdmin: boolean;
    login: (email: string) => Promise<void>;
    verifyOtp: (email: string, otp: string) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<UserProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const token = localStorage.getItem("accessToken");
            if (token) {
                const response = await authService.getCurrentUser();
                if (response.successfully && response.data) {
                    setUser(response.data);
                } else {
                    authService.clearSession();
                    setUser(null);
                }
            }
        } catch (error) {
            console.error("Auth check failed", error);
            authService.clearSession();
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    };

    const refreshUser = async () => {
        await checkAuth();
    };

    const login = async (email: string) => {
        try {
            // First try standard sign in
            await authService.signIn({ email });
        } catch (error: any) {
            // If backend says user is admin and should use admin endpoint
            const message = error.response?.data?.message || "";
            if (message.includes("admin users must use /auth/admin/signin")) {
                console.log("Retrying with admin sign in...");
                await authService.adminSignIn({ email });
            } else {
                throw error;
            }
        }
    };

    const verifyOtp = async (email: string, otp: string) => {
        const response = await authService.verify({ email, otp });
        if (response.successfully && response.data) {
            const { access_token, refresh_token, user } = response.data;
            if (access_token) localStorage.setItem("accessToken", access_token);
            if (refresh_token) localStorage.setItem("refreshToken", refresh_token);
            if (user) {
                localStorage.setItem("user", JSON.stringify(user));
                setUser(user);
            }
        } else {
            throw new Error(response.message || "Verification failed");
        }
    };

    const logout = async () => {
        try {
            const refreshToken = localStorage.getItem("refreshToken");
            if (refreshToken) {
                await authService.logout({ refresh_token: refreshToken });
            }
        } catch (error) {
            console.error("Logout failed", error);
        } finally {
            authService.clearSession();
            setUser(null);
            router.push("/signin");
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            isLoading,
            isAuthenticated: !!user,
            isAdmin: !!user?.is_admin,
            login,
            verifyOtp,
            logout,
            refreshUser
        }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
