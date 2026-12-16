"use client";

import { Loader2 } from "lucide-react";
import { t } from "@/lib/i18n";

export function Spinner({ className = "h-5 w-5" }: { className?: string }) {
  return <Loader2 className={`animate-spin text-brand-600 ${className}`} aria-label={t("loading")} />;
}

export function PageLoader({ label = t("loading") }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-sm text-gray-500">
      <Spinner className="h-7 w-7" />
      <span>{label}</span>
    </div>
  );
}
