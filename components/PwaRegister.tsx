"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { startInstallPromptListener } from "@/lib/install-prompt";

startInstallPromptListener();

export function PwaRegister() {
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let active = true;
    const onMessage = (event: MessageEvent<unknown>) => {
      if (typeof event.data !== "object" || event.data === null || !("type" in event.data)) return;
      const message = event.data as { type: unknown; url?: unknown };
      if (message.type === "push") {
        void queryClient.invalidateQueries();
      } else if (message.type === "open" && typeof message.url === "string" && message.url.startsWith("/") && !message.url.startsWith("//")) {
        router.push(message.url);
      }
    };
    const register = () => {
      void navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch((error: unknown) => {
        if (active) console.warn("Service worker registration failed", error);
      });
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
    return () => {
      active = false;
      navigator.serviceWorker.removeEventListener("message", onMessage);
      window.removeEventListener("load", register);
    };
  }, [queryClient, router]);
  return null;
}
