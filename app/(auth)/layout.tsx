import { AuthHeader } from "@/components/auth/AuthHeader";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex h-dvh flex-col bg-[#121214] text-white overflow-hidden">
            <AuthHeader />
            <main className="flex-1 flex flex-col w-full">
                {children}
            </main>
        </div>
    );
}
