"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/BottomNav";
import { ProfileGate } from "@/components/ProfileGate";
import { SessionProvider } from "@/lib/session";

const fullScreenRoutes = [
  /^\/contacts\/[^/]+$/,
  /^\/contacts\/[^/]+\/edit$/,
  /^\/rdv\/new$/,
  /^\/rdv\/[^/]+$/,
  /^\/rdv\/[^/]+\/edit$/,
  /^\/event\/[^/]+$/,
  /^\/j\/[^/]+$/,
  /^\/u\/[^/]+$/,
  /^\/history\/day\/[^/]+$/,
  /^\/settings\/.+$/,
  /^\/partners$/,
  /^\/welcome$/,
];

function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/";
  const showTabs = !fullScreenRoutes.some((pattern) => pattern.test(pathname));
  return (
    <>
      <div className={`min-h-dvh ${showTabs ? "pb-[calc(4rem+env(safe-area-inset-bottom))]" : ""}`}>{children}</div>
      {showTabs && <BottomNav />}
    </>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ProfileGate>
        <AppFrame>{children}</AppFrame>
      </ProfileGate>
    </SessionProvider>
  );
}
