"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { PwaRegister } from "@/components/PwaRegister";
import { Splash } from "@/components/ui/Splash";
import { ToastProvider } from "@/components/ui/Toast";
import { I18nProvider } from "@/lib/i18n/I18nProvider";
import { AppError } from "@/lib/errors";

function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        retry: (count, error) => {
          if (error instanceof AppError) return false;
          if (typeof error === "object" && error !== null && ("status" in error || "statusCode" in error)) {
            const status = Number("status" in error ? error.status : error.statusCode);
            if (status >= 400 && status < 500) return false;
          }
          return count < 2;
        },
      },
    },
  });
}

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(makeQueryClient);
  return (
    <I18nProvider fallback={<Splash />}>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <PwaRegister />
          {children}
        </ToastProvider>
      </QueryClientProvider>
    </I18nProvider>
  );
}
