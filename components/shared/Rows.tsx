"use client";

import { Crown } from "lucide-react";
import type { ReactNode } from "react";
import { toneClasses } from "@/components/ui/tones";
import type { Rendezvous } from "@/lib/domain/models";
import { rdvIsOrganizer } from "@/lib/domain/models";
import { monthShort } from "@/lib/domain/dates";
import { t } from "@/lib/i18n";

export function DateBlock({ date }: { date: Date }) {
  return (
    <div className="flex h-[58px] w-[58px] flex-col items-center justify-center rounded-2xl bg-brand-50 dark:bg-gray-800">
      <span className="text-xl font-bold leading-6 text-brand-700 dark:text-brand-300">{date.getDate()}</span>
      <span className="text-[11px] font-semibold uppercase text-brand-700 dark:text-brand-300">{monthShort(date)}</span>
    </div>
  );
}

export function InfoLine({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-1">
      <span className="w-36 shrink-0 text-sm text-gray-500 dark:text-gray-400">{label}</span>
      <span className="min-w-0 flex-1 text-sm font-medium">{children}</span>
    </div>
  );
}

export function OwnerPill({ rdv, long = false }: { rdv: Rendezvous; long?: boolean }) {
  const mine = rdvIsOrganizer(rdv);
  const tone = mine ? toneClasses.brand : toneClasses.gray;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${tone.bg} ${tone.fg}`}>
      {mine && <Crown className="h-3.5 w-3.5" />}
      {mine ? long ? t("organizedByYou") : t("byYou") : t("youAreGuest")}
    </span>
  );
}
