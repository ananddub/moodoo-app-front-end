import Link from "next/link";
import { Home } from "lucide-react";

export default function NotFound() {
    return (
        <div className="min-h-screen bg-[#121214] text-white flex flex-col items-center justify-center px-6">
            <div className="text-center max-w-sm">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-[#E3C804] mb-4">
                    404
                </p>
                <h1 className="text-3xl font-black tracking-tight text-white mb-3">
                    Page not found
                </h1>
                <p className="text-sm text-white/50 leading-relaxed mb-8">
                    This page doesn't exist or isn't available right now.
                </p>
                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 bg-[#E3C804] text-black font-bold rounded-2xl px-6 h-12 hover:bg-[#E3C804]/90 transition-colors"
                >
                    <Home className="w-4 h-4" />
                    Back to Dashboard
                </Link>
            </div>
        </div>
    );
}
