'use client';
import React, { useState, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Camera, Lock, Loader2 } from "lucide-react";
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
        bio: user?.bio || "",
    });

    const handleSave = async () => {
        setIsLoading(true);
        try {
            const res = await userService.updateProfile({
                name: formData.name,
                preferred_name: formData.preferred_name,
                bio: formData.bio,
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

    return (
        <div className="min-h-screen bg-[#121214] text-white flex justify-center">
            <div className="w-full max-w-md bg-[#121214] flex flex-col min-h-screen relative shadow-2xl">

                {/* Header */}
                <div className="p-6 flex items-center justify-between border-b border-white/5">
                    <Button variant="ghost" size="icon" onClick={() => router.back()} className="rounded-full hover:bg-white/10 text-white">
                        <ChevronLeft className="w-6 h-6" />
                    </Button>
                    <span className="font-bold text-lg">Edit Profile</span>
                    <div className="w-10" /> {/* Spacer */}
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
                            <div className="w-32 h-32 rounded-2xl bg-[#E3C804] flex items-center justify-center text-4xl text-black font-bold overflow-hidden">
                                {isAvatarLoading ? (
                                    <Loader2 className="w-10 h-10 animate-spin" />
                                ) : user?.avatar_url ? (
                                    <img src={user.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    user?.name?.[0] || "U"
                                )}
                            </div>
                            {/* Camera Icon Overlay */}
                            <div className="absolute -bottom-2 -right-2 bg-[#25262B] border-4 border-[#121214] rounded-full p-2">
                                <Camera className="w-4 h-4 text-white" />
                            </div>
                        </div>
                        <span className="text-sm text-white/60 mt-3">Change Photo</span>
                    </div>

                    {/* Form Fields */}
                    <div className="space-y-6 flex-1">
                        <div className="space-y-2">
                            <Label className="text-white/60 text-xs">Full Name</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className="bg-[#2A2B2E] border-white/5 text-white h-12 rounded-xl focus:ring-[#E3C804]/50"
                                placeholder="Add Fullname"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-white/60 text-xs">Preferred Name</Label>
                            <Input
                                value={formData.preferred_name}
                                onChange={(e) => setFormData({ ...formData, preferred_name: e.target.value })}
                                className="bg-[#2A2B2E] border-white/5 text-white h-12 rounded-xl focus:ring-[#E3C804]/50"
                                placeholder="Add Preferred Name"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label className="text-white/60 text-xs">Bio</Label>
                            <Input
                                value={formData.bio}
                                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                className="bg-[#2A2B2E] border-white/5 text-white h-12 rounded-xl focus:ring-[#E3C804]/50"
                                placeholder="Tell us about yourself"
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center gap-2">
                                <Label className="text-white/60 text-xs">Email Address</Label>
                                <Lock className="w-3 h-3 text-white/40" />
                            </div>
                            <Input
                                value={formData.email}
                                disabled
                                className="bg-[#1A1B1E] border-white/5 text-white/40 h-12 rounded-xl cursor-not-allowed"
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="mt-8">
                        <Button
                            onClick={handleSave}
                            disabled={isLoading || isAvatarLoading}
                            className="w-full bg-[#E3C804] text-black font-bold h-12 rounded-xl hover:bg-[#E3C804]/90 transition-all text-base"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                            Save Update
                        </Button>
                    </div>

                </div>
            </div>
        </div>
    );
}
