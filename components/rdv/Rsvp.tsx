"use client";

import { Check, Clock3, X } from "lucide-react";
import { Button } from "@/components/ui";
import type { Rsvp } from "@/lib/domain/models";
import { t } from "@/lib/i18n";

export function RsvpButtons({
  value,
  busy = false,
  onAnswer,
}: {
  value: Rsvp | null;
  busy?: boolean;
  onAnswer(answer: Rsvp): void;
}) {
  const options: { value: Rsvp; label: string; Icon: typeof Check; tone: string }[] = [
    { value: "declined", label: t("rsvpDecline"), Icon: X, tone: "text-red-600" },
    { value: "pending", label: t("rsvpMaybe"), Icon: Clock3, tone: "text-amber-600" },
    { value: "accepted", label: t("rsvpAccept"), Icon: Check, tone: "text-emerald-600" },
  ];
  return (
    <div className="grid grid-cols-3 gap-1 rounded-2xl bg-gray-100 p-1 dark:bg-gray-800">
      {options.map(({ value: answer, label, Icon, tone }) => (
        <button
          key={answer}
          type="button"
          disabled={busy || value === answer}
          aria-pressed={value === answer}
          onClick={() => onAnswer(answer)}
          className={`flex min-h-10 items-center justify-center gap-1 rounded-xl px-1 text-sm font-semibold transition disabled:opacity-70 ${
            value === answer ? "bg-brand-600 text-white shadow-sm" : "text-gray-600 hover:bg-white dark:text-gray-300 dark:hover:bg-gray-700"
          }`}
        >
          <Icon className={`h-4 w-4 shrink-0 ${value === answer ? "text-white" : tone}`} aria-hidden />
          <span className="truncate">{label}</span>
        </button>
      ))}
    </div>
  );
}
