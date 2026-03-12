"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useWorkspace } from "@/context/WorkspaceContext";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { workspaces, isLoading: isWorkspaceLoading } = useWorkspace();
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsTransitioning(true);

      if (!isAuthLoading && !isWorkspaceLoading) {
        if (isAuthenticated) {
          if (workspaces.length > 0) {
            router.push("/dashboard");
          } else {
            router.push("/hub-create");
          }
        } else {
          router.push("/signup");
        }
      }
    }, 5000);

    return () => clearTimeout(timer);
  }, [isAuthenticated, isAuthLoading, isWorkspaceLoading, workspaces, router]);

  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#121214] overflow-hidden">
      <div className={`transition-all duration-1000 ease-in-out ${isTransitioning ? 'scale-110 opacity-0 blur-sm' : 'scale-100 opacity-100 blur-0'}`}>
        <h1 className="text-5xl md:text-6xl font-black tracking-tighter text-white select-none">
          moo.doo
        </h1>
        <div className="mt-2 flex justify-center">
          <div className="w-1 h-1 bg-[#E3C804] rounded-full animate-ping" />
        </div>
      </div>
    </div>
  );
}
