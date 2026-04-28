"use client";

import { useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Link2, Loader2, X, Search } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useAuth } from "@/context/AuthContext";
import { workspaceService } from "@/services/workspace";
import { cn } from "@/lib/utils";
import Image from "next/image";

// ─── Mock contacts (replace with real Google Contacts API) ───────────────────
const MOCK_CONTACTS = [
    { id: "1", name: "opeakangbe@gmail.com",                   email: "opeakangbe@gmail.com",                   color: "#3D9970" },
    { id: "2", name: "kobiowuabdulhadi@student.oauife.edu.ng", email: "kobiowuabdulhadi@student.oauife.edu.ng", color: "#27AE60" },
    { id: "3", name: "jeph@avoda.studio",                      email: "jeph@avoda.studio",                      color: "#E74C3C" },
    { id: "4", name: "rahmahcafe@gmail.com",                   email: "rahmahcafe@gmail.com",                   color: "#8E44AD" },
    { id: "5", name: "25digitalz@gmail.com",                   email: "25digitalz@gmail.com",                   color: "#E67E22" },
    { id: "6", name: "Adaeze Sokan",                           email: "adaeze@venturesplatform.com",             color: "#2980B9" },
    { id: "7", name: "daviesdtmnigeria@gmail.com",             email: "daviesdtmnigeria@gmail.com",             color: "#16A085" },
];

function InvitePageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const fromDashboard = searchParams.get("from") === "dashboard";
    const { currentWorkspace, isLoading: isWorkspaceLoading } = useWorkspace();
    const { user } = useAuth();

    // Chip input state
    const [chips, setChips] = useState<string[]>([]);
    const [inputValue, setInputValue] = useState("");
    const inputRef = useRef<HTMLInputElement>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Google contacts modal state
    const [showContacts, setShowContacts] = useState(false);
    const [contactSearch, setContactSearch] = useState("");
    const [selectedContacts, setSelectedContacts] = useState<Set<string>>(new Set());

    // ── Chip helpers ────────────────────────────────────────────────────────
    const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

    const addChip = (value: string) => {
        const trimmed = value.trim().replace(/,+$/, "");
        const isOwn = trimmed.toLowerCase() === user?.email?.toLowerCase();
        if (trimmed && isValidEmail(trimmed) && !chips.includes(trimmed) && !isOwn) {
            setChips(prev => [...prev, trimmed]);
        }
        setInputValue("");
    };

    const removeChip = (index: number) => setChips(prev => prev.filter((_, i) => i !== index));

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (["Enter", ",", "Tab"].includes(e.key)) {
            e.preventDefault();
            addChip(inputValue);
        } else if (e.key === "Backspace" && inputValue === "" && chips.length > 0) {
            removeChip(chips.length - 1);
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasted = e.clipboardData.getData("text");
        pasted.split(/[,\s\n]+/).forEach(v => addChip(v));
    };

    // ── Google contacts ─────────────────────────────────────────────────────
    const filteredContacts = MOCK_CONTACTS.filter(c =>
        c.name.toLowerCase().includes(contactSearch.toLowerCase()) ||
        c.email.toLowerCase().includes(contactSearch.toLowerCase())
    );

    const toggleContact = (email: string) => {
        setSelectedContacts(prev => {
            const next = new Set(prev);
            next.has(email) ? next.delete(email) : next.add(email);
            return next;
        });
    };

    const confirmContacts = () => {
        selectedContacts.forEach(email => {
            if (!chips.includes(email)) setChips(prev => [...prev, email]);
        });
        setSelectedContacts(new Set());
        setShowContacts(false);
    };

    // ── Submit ───────────────────────────────────────────────────────────────
    const handleSubmit = async () => {
        const emailsToInvite = chips.filter(e => e.toLowerCase() !== user?.email?.toLowerCase());

        if (!currentWorkspace?.id) {
            localStorage.setItem("pendingInvites", JSON.stringify(emailsToInvite));
            router.push("/hub-create");
            return;
        }

        if (emailsToInvite.length === 0) {
            router.push(fromDashboard ? "/dashboard/team" : "/personal-info");
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await workspaceService.inviteMembers(currentWorkspace.id, { emails: emailsToInvite });
            if (res.successfully) {
                router.push(fromDashboard ? "/dashboard/team" : "/personal-info");
            } else {
                alert(res.message || "Failed to send invites");
            }
        } catch {
            alert("Failed to send invites");
        } finally {
            setIsSubmitting(false);
        }
    };

    const shareUrl = `https://join.moodoo.com/${currentWorkspace?.slug || "..."}`;
    const hasChips = chips.length > 0;
    const workspaceName = currentWorkspace?.name || "your Hub";

    return (
        <div className="flex h-dvh flex-col bg-[#121212] text-white overflow-hidden">

            {/* Header */}
            <div className="h-[72px] flex items-center justify-between px-4 border-b border-[#383838] shrink-0">
                <button onClick={() => router.back()} className="w-10 h-10 flex items-center justify-center rounded-lg">
                    <ArrowLeft className="w-4 h-4 text-white" />
                </button>
                <span className="text-[16px] font-bold text-white tracking-[-0.02em]">
                    Workspace Information
                </span>
                <div className="w-10" />
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto">
                <div className="flex flex-col px-4 pb-8 max-w-md mx-auto w-full">

                    {/* Step */}
                    {!fromDashboard && (
                        <p className="text-center text-[14px] font-semibold text-white/60 tracking-[-0.02em] mt-6">
                            Step 2 of 5
                        </p>
                    )}

                    {/* Title */}
                    <h2 className="text-center text-[24px] font-semibold text-white tracking-[-0.02em] leading-[33px] mt-4 px-2">
                        {fromDashboard ? "Invite Team Members" : `Who else is part of ${workspaceName}?`}
                    </h2>

                    {/* Subtitle */}
                    <p className="text-center text-[12px] font-normal text-white/80 tracking-[-0.02em] leading-[16px] mt-3 px-2">
                        Just a heads-up, invitations expire after 30 days
                    </p>

                    {/* Chip input */}
                    <div className="mt-8">
                        <label className="block text-[14px] font-medium text-white tracking-[-0.02em] mb-2">
                            Add your team members by email
                        </label>

                        <div
                            className="min-h-[128px] bg-[#2C2C2C] border border-[#2C2C2C] rounded-lg py-[10px] px-[14px] flex flex-wrap items-start gap-2 cursor-text"
                            style={{ boxShadow: "0px 1px 2px rgba(10, 13, 18, 0.05)" }}
                            onClick={() => inputRef.current?.focus()}
                        >
                            {chips.map((chip, i) => (
                                <span
                                    key={i}
                                    className="flex items-center gap-1 bg-[#363636] text-white/80 text-[12px] font-normal px-[6px] py-[2px] rounded-[4px]"
                                >
                                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                        <path d="M1 1l10 5-10 5V7.5l7-1.5-7-1.5V1z" stroke="rgba(255,255,255,0.8)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                    {chip}
                                    <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); removeChip(i); }}
                                        className="text-white hover:text-white/60 ml-0.5"
                                    >
                                        <X className="w-3 h-3" />
                                    </button>
                                </span>
                            ))}
                            <input
                                ref={inputRef}
                                type="email"
                                value={inputValue}
                                onChange={e => setInputValue(e.target.value)}
                                onKeyDown={handleKeyDown}
                                onPaste={handlePaste}
                                onBlur={() => inputValue && isValidEmail(inputValue) && addChip(inputValue)}
                                placeholder={chips.length === 0 ? "Enter email address" : ""}
                                className="flex-1 min-w-[160px] bg-transparent outline-none border-none text-[12px] text-white/80 placeholder:text-[#676666] py-[2px]"
                            />
                        </div>

                        {/* Add from Google Contacts */}
                        <button
                            type="button"
                            onClick={() => setShowContacts(true)}
                            className="flex items-center gap-1 mt-3 text-[14px] font-medium text-[#1C9BD1]"
                        >
                            <Image
                                src="https://www.svgrepo.com/show/475656/google-color.svg"
                                alt="Google"
                                width={20}
                                height={20}
                            />
                            Add from Google Contacts
                        </button>
                    </div>

                    {/* Launch button */}
                    <Button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                        className={cn(
                            "w-full h-[56px] mt-8 rounded-2xl text-[18px] font-bold tracking-[-0.02em] transition-all active:scale-[0.98]",
                            hasChips
                                ? "bg-[#E3C804] text-[#121212] hover:bg-[#E3C804]/90"
                                : "bg-[rgba(227,200,4,0.24)] text-black/50 cursor-not-allowed"
                        )}
                    >
                        {isSubmitting
                            ? <Loader2 className="animate-spin" />
                            : fromDashboard ? "Send Invites" : "Launch Moodoo"
                        }
                    </Button>

                    {/* Skip */}
                    {!fromDashboard && (
                        <button
                            type="button"
                            onClick={() => router.push("/personal-info")}
                            className="w-full text-center text-[14px] font-semibold text-white mt-4"
                        >
                            Skip this step
                        </button>
                    )}

                    {/* OR */}
                    <div className="flex items-center gap-3 mt-6">
                        <div className="flex-1 h-px bg-white/10" />
                        <span className="text-[14px] text-white/40 tracking-[-0.02em]">OR</span>
                        <div className="flex-1 h-px bg-white/10" />
                    </div>

                    {/* Copy link */}
                    <div className="mt-4 flex items-center bg-[#2C2C2C] rounded-xl px-4 h-14 gap-3 border border-[#383838]">
                        <Link2 className="w-4 h-4 text-white/40 shrink-0" />
                        <span className="flex-1 text-[13px] text-white/60 font-mono truncate">
                            {shareUrl}
                        </span>
                        <div className="w-px h-6 bg-white/10 shrink-0" />
                        <button
                            type="button"
                            onClick={() => navigator.clipboard.writeText(shareUrl)}
                            className="text-[13px] font-bold text-white shrink-0"
                        >
                            Copy
                        </button>
                    </div>

                    {/* Share via WhatsApp */}
                    <button
                        type="button"
                        onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Join my Moodoo workspace: ${shareUrl}`)}`, "_blank")}
                        className="flex items-center justify-center gap-2 mt-3 text-[13px] font-medium text-white/60"
                    >
                        Share via
                        <Image
                            src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
                            alt="WhatsApp"
                            width={20}
                            height={20}
                        />
                    </button>
                </div>
            </div>

            {/* Google Contacts Modal */}
            {showContacts && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center z-50 px-4" onClick={() => setShowContacts(false)}>
                    <div
                        className="w-full max-w-[358px] max-h-[85dvh] bg-[#1E1E1E] rounded-lg p-6 flex flex-col"
                        onClick={e => e.stopPropagation()}
                    >
                        {/* Modal header */}
                        <div className="flex items-center justify-between mb-4 shrink-0">
                            <h3 className="text-[16px] font-bold text-white tracking-[-0.02em]">
                                Select from Google Contacts
                            </h3>
                            <button onClick={() => setShowContacts(false)} className="text-white/40 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Search */}
                        <div className="flex items-center gap-2 bg-[#2C2C2C] rounded-lg px-4 h-10 mb-3 shrink-0">
                            <Search className="w-4 h-4 text-white/40 shrink-0" />
                            <input
                                type="text"
                                placeholder="Search for a contact"
                                value={contactSearch}
                                onChange={e => setContactSearch(e.target.value)}
                                className="flex-1 bg-transparent outline-none text-[14px] text-white placeholder:text-white/30"
                            />
                        </div>

                        <p className="text-[12px] mb-1 shrink-0">
                            <span className="font-bold text-white">All contacts</span>
                            <span className="text-white/40"> ({MOCK_CONTACTS.length})</span>
                        </p>

                        {/* Contact list */}
                        <div className="flex-1 overflow-y-auto min-h-0">
                            {filteredContacts.map(contact => {
                                const hasRealName = contact.name !== contact.email;
                                const displayText = hasRealName
                                    ? `${contact.name} (${contact.email})`
                                    : contact.email;
                                return (
                                    <button
                                        key={contact.id}
                                        type="button"
                                        onClick={() => toggleContact(contact.email)}
                                        className="w-full flex items-center gap-3 px-2 py-3 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors"
                                    >
                                        <div
                                            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-[13px] font-bold text-white"
                                            style={{ backgroundColor: contact.color }}
                                        >
                                            {contact.name[0].toUpperCase()}
                                        </div>
                                        <span className="flex-1 text-left text-[13px] text-white truncate">
                                            {displayText}
                                        </span>
                                        <div className={cn(
                                            "w-4 h-4 rounded-sm border shrink-0 flex items-center justify-center transition-colors",
                                            selectedContacts.has(contact.email)
                                                ? "bg-[#E3C804] border-[#E3C804]"
                                                : "border-white/30 bg-transparent"
                                        )}>
                                            {selectedContacts.has(contact.email) && (
                                                <svg viewBox="0 0 12 10" className="w-2.5 h-2.5">
                                                    <path d="M1 5l3 3 7-7" stroke="black" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 mt-4 pt-4 border-t border-white/5 shrink-0">
                            <Button
                                variant="outline"
                                onClick={() => setShowContacts(false)}
                                className="flex-1 h-11 rounded-lg bg-transparent border-white/20 text-white hover:bg-white/5 font-semibold"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={confirmContacts}
                                disabled={selectedContacts.size === 0}
                                className="flex-1 h-11 rounded-lg bg-transparent border border-white/20 text-white font-semibold hover:bg-white/5 disabled:opacity-30"
                            >
                                Select Coworkers
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function InvitePage() {
    return (
        <Suspense fallback={<div className="flex h-dvh items-center justify-center bg-[#121212] text-white">Loading...</div>}>
            <InvitePageContent />
        </Suspense>
    );
}
