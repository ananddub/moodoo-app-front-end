'use client';
import React, { useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { ChevronLeft, PlusCircle, Lock, Loader2, User, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { userService } from "@/services/users";
import axios from "axios";

export default function EditProfilePage() {
    const { user, refreshUser } = useAuth();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isAvatarLoading, setIsAvatarLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        name: user?.name || "",
        preferred_name: user?.preferred_name || "",
        email: user?.email || "",
    });

    const handleSave = async () => {
        setIsLoading(true);
        try {
            const res = await userService.updateProfile({
                name: formData.name,
                preferred_name: formData.preferred_name,
            });

            if (res.successfully) {
                await refreshUser();
                router.back();
            }
        } catch (error) {
            console.error("Failed to update profile", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setIsAvatarLoading(true);
        try {
            // 1. Get pre-signed URL
            const urlRes = await userService.getUploadUrl();
            if (!urlRes.successfully || !urlRes.data || !urlRes.data.upload_url || !urlRes.data.key) {
                throw new Error("Failed to get upload URL");
            }

            const { upload_url, key } = urlRes.data;

            // 2. Upload to S3
            await axios.put(upload_url, file, {
                headers: { "Content-Type": file.type }
            });

            // 3. Confirm upload
            const confirmRes = await userService.confirmUpload({ key });
            if (confirmRes.successfully) {
                await refreshUser();
            }
        } catch (error) {
            console.error("Failed to upload avatar", error);
        } finally {
            setIsAvatarLoading(false);
        }
    };

    const isSaveEnabled = formData.name.trim().length > 0 && !isLoading && !isAvatarLoading;

    return (
        <div className="min-h-screen bg-black text-white flex flex-col">
            {/* Header */}
            <div className="px-4 pt-6 pb-3 flex items-center justify-between border-b border-white/5">
                <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full hover:bg-white/10 text-white">
                    <ChevronLeft className="w-6 h-6" />
                </Button>
                <span className="font-bold text-base">Workspace Information</span>
                <div className="w-10" />
            </div>

            <div className="flex-1 p-6 flex flex-col">

                {/* Avatar Upload */}
                <div className="flex flex-col items-center mb-10">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        className="hidden"
                    />
                    <div
                        className="relative group cursor-pointer"
                        onClick={handleAvatarClick}
                    >
                        <div className="w-32 h-32 rounded-2xl bg-[#E3C804] flex items-center justify-center overflow-hidden">
                            {isAvatarLoading ? (
                                <Loader2 className="w-10 h-10 text-black animate-spin" />
                            ) : user?.avatar_url ? (
                                <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <User className="w-16 h-16 text-white opacity-80" />
                            )}
                        </div>
                        {/* PlusCircle Overlay */}
                        <div className="absolute -bottom-2 -right-2 bg-[#25262B] border-4 border-black rounded-full p-2">
                            <PlusCircle className="w-4 h-4 text-white" />
                        </div>
                    </div>
                    <span className="text-sm text-white/60 mt-4">Change Photo</span>
                </div>

                {/* Form Fields */}
                <div className="space-y-6 flex-1">
                    <div className="space-y-2">
                        <Label className="text-white/60 text-xs font-semibold">Full Name</Label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="bg-[#1A1B1E] border border-white/5 text-white h-12 rounded-xl focus:ring-[#E3C804]/50 pl-10"
                                placeholder="Add Fullname"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-white/60 text-xs font-semibold">Preferred Name</Label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                            <Input
                                value={formData.preferred_name}
                                onChange={(e) => setFormData({ ...formData, preferred_name: e.target.value })}
                                className="bg-[#1A1B1E] border border-white/5 text-white h-12 rounded-xl focus:ring-[#E3C804]/50 pl-10"
                                placeholder="Add Preferred Name"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Label className="text-white/60 text-xs font-semibold">Email Address</Label>
                            <Lock className="w-3 h-3 text-white/40" />
                        </div>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                            <Input
                                value={formData.email}
                                disabled
                                className="bg-[#1A1B1E] border border-white/5 text-white/40 h-12 rounded-xl cursor-not-allowed pl-10"
                            />
                        </div>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="mt-8">
                    <button
                        onClick={isSaveEnabled ? handleSave : undefined}
                        disabled={!isSaveEnabled}
                        className={`w-full h-14 rounded-2xl font-black uppercase tracking-widest text-sm transition-all ${
                            isSaveEnabled
                                ? "bg-[#E3C804] text-black"
                                : "bg-[#2A2B2E] text-white/30 cursor-not-allowed"
                        }`}
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Save Update"}
                    </button>
                </div>

            </div>
        </div>
    );
}
