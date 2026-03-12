import { AuthHeader } from "@/components/auth/AuthHeader";

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="flex min-h-screen flex-col bg-[#121214] text-white">
            <AuthHeader />
            <main className="flex-1 flex flex-col w-full">
                {children}
            </main>
        </div>
    );
}
