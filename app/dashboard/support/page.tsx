"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter, notFound } from "next/navigation";
import { ChevronLeft, Search, SlidersHorizontal, Plus } from "lucide-react";
import { supportService } from "@/services/support";
import { TicketListItem, TicketStatus } from "@/types/api";
import { CreateTicketModal } from "@/components/dashboard/Support/CreateTicketModal";
import { FLAGS } from "@/lib/feature-flags";

function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function StatusPill({ status }: { status: TicketStatus }) {
    if (status === "open") {
        return (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap bg-[#1A3A5C] text-[#4B9EFF] border border-[#4B9EFF]/30">
                Open
            </span>
        );
    }
    if (status === "in_progress") {
        return (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap bg-[#2A2A1A] text-[#E3C804] border border-[#E3C804]/30">
                In Progress
            </span>
        );
    }
    return (
        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold whitespace-nowrap bg-[#2A2A2A] text-white/50 border border-white/10">
            Closed
        </span>
    );
}

const FILTER_OPTIONS: { label: string; value: TicketStatus | "all" }[] = [
    { label: "All", value: "all" },
    { label: "Open", value: "open" },
    { label: "Closed", value: "closed" },
    { label: "In Progress", value: "in_progress" },
];

export default function SupportPage() {
    if (!FLAGS.support) notFound();
    const router = useRouter();
    const [tickets, setTickets] = useState<TicketListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<TicketStatus | "all">("all");
    const [filterOpen, setFilterOpen] = useState(false);
    const [showStatus, setShowStatus] = useState(true);
    const [createOpen, setCreateOpen] = useState(false);
    const filterRef = useRef<HTMLDivElement>(null);

    const reloadTickets = () => {
        setLoading(true);
        supportService.listTickets().then((res) => {
            if (res.successfully && res.data) setTickets(res.data);
        }).finally(() => setLoading(false));
    };

    useEffect(() => {
        reloadTickets();
    }, []);

    useEffect(() => {
        function handleClick(e: MouseEvent) {
            if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
                setFilterOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, []);

    const filtered = tickets.filter((t) => {
        const matchesSearch =
            t.subject.toLowerCase().includes(search.toLowerCase()) ||
            t.display_id.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === "all" || t.status === filter;
        return matchesSearch && matchesFilter;
    });

    function handleFilterSelect(value: TicketStatus | "all") {
        setFilter(value);
        setShowStatus(value === "all");
        setFilterOpen(false);
    }

    return (
        <div className="flex flex-col min-h-screen bg-black text-white">
            {/* Header */}
            <div className="flex items-center justify-center px-4 pt-6 pb-4 relative">
                <button
                    onClick={() => router.back()}
                    className="absolute left-4 p-2 rounded-full hover:bg-white/5 transition-colors"
                >
                    <ChevronLeft className="w-5 h-5 text-white/70" />
                </button>
                <h1 className="text-base font-bold text-white">Help &amp; Support</h1>
                <button
                    onClick={() => setCreateOpen(true)}
                    className="absolute right-4 p-2 rounded-full bg-[#E3C804] text-black hover:bg-[#E3C804]/90 transition-colors"
                    aria-label="New ticket"
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>

            {/* Search + Filter */}
            <div className="px-4 pb-6 relative">
                <div className="flex items-center bg-[#111A22] border border-white/10 rounded-2xl px-4 py-3 gap-3">
                    <Search className="w-4 h-4 text-white/30 shrink-0" />
                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search requests"
                        className="flex-1 bg-transparent text-sm text-white placeholder:text-white/30 outline-none"
                    />
                    <div ref={filterRef} className="relative">
                        <button
                            onClick={() => setFilterOpen((v) => !v)}
                            className="p-1 rounded-lg hover:bg-white/5 transition-colors"
                        >
                            <SlidersHorizontal className="w-4 h-4 text-white/50" />
                        </button>
                        {filterOpen && (
                            <div className="absolute right-0 top-8 z-50 bg-[#1A2530] border border-white/10 rounded-2xl overflow-hidden shadow-2xl min-w-[140px] animate-in fade-in zoom-in-95 duration-150">
                                {FILTER_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() => handleFilterSelect(opt.value)}
                                        className={`w-full text-left px-5 py-3 text-sm font-semibold transition-colors hover:bg-white/5 ${
                                            opt.value === "open"
                                                ? "text-[#4B9EFF]"
                                                : opt.value === "in_progress"
                                                ? "text-[#E3C804]"
                                                : "text-white/80"
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="flex-1 px-4">
                {/* Column Headers */}
                <div className={`grid text-[11px] font-bold text-white/40 uppercase tracking-wide pb-3 border-b border-white/5 ${showStatus ? "grid-cols-[70px_1fr_90px_auto]" : "grid-cols-[70px_1fr_90px]"}`}>
                    <span>ID</span>
                    <span>Subject</span>
                    <span className="text-right">Last Activity</span>
                    {showStatus && <span className="text-right">Status</span>}
                </div>

                {loading ? (
                    <div className="py-16 text-center text-white/30 text-sm">Loading...</div>
                ) : filtered.length === 0 ? (
                    <div className="py-16 text-center flex flex-col items-center gap-3">
                        <p className="text-white/30 text-sm">No tickets found</p>
                        <button
                            onClick={() => setCreateOpen(true)}
                            className="flex items-center gap-2 bg-[#E3C804] text-black px-4 py-2 rounded-xl text-sm font-bold hover:bg-[#E3C804]/90 transition-colors"
                        >
                            <Plus className="w-4 h-4" />
                            Create a Ticket
                        </button>
                    </div>
                ) : (
                    filtered.map((ticket) => (
                        <button
                            key={ticket.id}
                            onClick={() => router.push(`/dashboard/support/${ticket.id}`)}
                            className={`w-full grid text-left py-4 border-b border-white/5 hover:bg-white/[0.02] transition-colors ${showStatus ? "grid-cols-[70px_1fr_90px_auto]" : "grid-cols-[70px_1fr_90px]"}`}
                        >
                            <span className="text-[12px] text-white/50 font-medium self-center">{ticket.display_id}</span>
                            <span className="text-[12px] text-white font-medium self-center pr-2 truncate">{ticket.subject}</span>
                            <span className="text-[11px] text-white/40 text-right self-center">{formatDate(ticket.last_activity_at)}</span>
                            {showStatus && (
                                <div className="flex justify-end self-center">
                                    <StatusPill status={ticket.status} />
                                </div>
                            )}
                        </button>
                    ))
                )}
            </div>

            <CreateTicketModal
                isOpen={createOpen}
                onClose={() => setCreateOpen(false)}
                onCreated={reloadTickets}
            />
        </div>
    );
}
