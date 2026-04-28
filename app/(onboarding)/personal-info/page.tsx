"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Camera, ArrowLeft, UserRound, Loader2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { userService } from "@/services/users";
import { cn } from "@/lib/utils";

export default function PersonalInfoPage() {
    const router = useRouter();
    const { user, refreshUser } = useAuth();
    const [name, setName] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (user) {
            setName(user.name || "");
            if (user.avatar_url) {
                setAvatarPreview(user.avatar_url);
            }
        }
    }, [user]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const objectUrl = URL.createObjectURL(file);
        setAvatarPreview(objectUrl);

        setIsUploading(true);
        try {
            const uploadRes = await userService.getUploadUrl();
            if (uploadRes.successfully && uploadRes.data?.upload_url && uploadRes.data.key) {
                const { upload_url, key } = uploadRes.data;
                await fetch(upload_url, {
                    method: "PUT",
                    body: file,
                    headers: { "Content-Type": file.type }
                });
                await userService.confirmUpload({ key });
                await refreshUser();
            } else {
                alert("Failed to initiate upload");
            }
        } catch (error) {
            console.error("Avatar upload failed", error);
            setAvatarPreview(user?.avatar_url || null);
        } finally {
            setIsUploading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await userService.updateProfile({ name });
            if (res.successfully) {
                await refreshUser();
                router.push("/pricing");
            }
        } catch (error) {
            console.error("Profile update failed", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen flex-col p-6 bg-[#121214] text-white">
            {/* Header */}
            <div className="mt-8 flex justify-between items-center">
                <ArrowLeft className="w-6 h-6 cursor-pointer text-white/60 hover:text-white" onClick={() => router.back()} />
                <span className="text-sm font-medium text-white/40">Step 3 of 5</span>
                <div className="w-6" /> {/* Spacer */}
            </div>

            <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
                <div className="mb-10 text-center">
                    <h2 className="text-3xl font-bold mb-2">What's your name?</h2>
                    <p className="text-white/60">
                        Adding your name and photo helps your teammates recognize you.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-2">
                        <label htmlFor="name" className="block text-sm font-medium text-white/60 pl-1">
                            Preferred Name
                        </label>
                        <div className="relative group">
                            <UserRound className={cn(
                                "absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors",
                                "text-white/40 group-focus-within:text-[#E3C804]"
                            )} />
                            <Input
                                id="name"
                                type="text"
                                placeholder="e.g. Baibhav"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className={cn(
                                    "w-full pl-12 pr-10 py-6 rounded-2xl bg-[#1A1B1E] placeholder:text-white/20 outline-none transition-all",
                                    "border border-transparent focus:border-[#E3C804]/50 focus:ring-0 text-white"
                                )}
                            />
                        </div>
                    </div>

                    <div className="space-y-4 flex flex-col items-center">
                        <label className="block text-sm font-medium text-white/60 mb-2">
                            Add Profile Picture (optional)
                        </label>

                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="relative w-32 h-32 rounded-full bg-[#1A1B1E] flex items-center justify-center cursor-pointer hover:bg-[#E3C804]/5 border-2 border-dashed border-white/10 hover:border-[#E3C804]/30 transition-all group overflow-hidden"
                        >
                            {avatarPreview ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={avatarPreview}
                                    alt="Avatar"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <Camera className="w-8 h-8 text-white/20 group-hover:text-[#E3C804] transition-colors" />
                            )}

                            {isUploading && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                    <Loader2 className="w-6 h-6 animate-spin text-[#E3C804]" />
                                </div>
                            )}
                        </div>
                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            disabled={isUploading}
                        />
                    </div>

                    <Button
                        type="submit"
                        className="w-full font-bold py-6 rounded-2xl bg-[#E3C804] text-black hover:bg-[#E3C804]/90 text-base mt-8"
                        disabled={isLoading || isUploading}
                    >
                        {isLoading ? <Loader2 className="animate-spin mr-2" /> : "Next"}
                    </Button>
                </form>
            </div>
        </div>
    );
}
