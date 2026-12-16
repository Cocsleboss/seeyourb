"use client";

import { dueInfo, type DueKind } from "@/lib/domain/dates";
import type { Contact } from "@/lib/domain/models";
import { toneClasses } from "@/components/ui/tones";

const dueTone: Record<DueKind, keyof typeof toneClasses> = {
  overdue: "red",
  today: "orange",
  soon: "amber",
  ok: "green",
  none: "gray",
};

export function DueBadge({ contact, short = false, className = "" }: { contact: Contact; short?: boolean; className?: string }) {
  const info = dueInfo(contact);
  const tone = toneClasses[dueTone[info.kind]];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tone.bg} ${tone.fg} ${className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${tone.solid}`} aria-hidden />
      {short ? info.short : info.label}
    </span>
  );
}
