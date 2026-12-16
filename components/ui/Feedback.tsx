"use client";

import { AlertCircle, Info } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { toneClasses, type Tone } from "@/components/ui/tones";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";

export function InfoBox({ children, tone = "brand" }: { children: ReactNode; tone?: Tone }) {
  const styles = toneClasses[tone];
  return <div role={tone === "red" ? "alert" : "status"} className={`rounded-2xl p-3.5 text-sm ${styles.bg} ${styles.fg}`}>{children}</div>;
}

export function ErrorCard({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
        <p className="min-w-0 flex-1 text-sm">{errorMessage(error)}</p>
        {onRetry && <Button variant="secondary" size="sm" onClick={onRetry}>{t("retry")}</Button>}
      </div>
    </div>
  );
}

export function MessageBox({ children }: { children: ReactNode }) {
  return <div className={`flex gap-2 rounded-2xl p-3.5 text-sm ${toneClasses.brand.bg} ${toneClasses.brand.fg}`}><Info className="h-5 w-5 shrink-0" />{children}</div>;
}
