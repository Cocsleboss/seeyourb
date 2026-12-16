"use client";

import { CalendarClock, Camera, Crown, Globe2, MapPin, UsersRound } from "lucide-react";
import Link from "next/link";
import { AvatarStack } from "@/components/ui/Avatar";
import { toneClasses } from "@/components/ui/tones";
import type { Rendezvous } from "@/lib/domain/models";
import { rdvDisplayTitle, rdvIsOrganizer, rdvIsTentative, rdvPhase, rdvSlotsOpen, rdvVisibility } from "@/lib/domain/models";
import { formatTime, monthShort, relativeDayLabel } from "@/lib/domain/dates";
import { rdvPhaseLabel, rdvStatusLabel } from "@/lib/domain/common";
import { t } from "@/lib/i18n";

export function RdvRow({ rdv, showStatus = true, dayLabel = true, showOwner = false }: { rdv: Rendezvous; showStatus?: boolean; dayLabel?: boolean; showOwner?: boolean }) {
  const phase = rdvPhase(rdv);
  const tone = toneClasses[phase === "cancelled" ? "gray" : phase === "done" ? "green" : phase === "past" ? "amber" : "brand"];
  return (
    <Link href={`/rdv/${rdv.id}`} className="flex items-center gap-3 px-4 py-3 transition active:bg-gray-100 dark:active:bg-gray-800">
      {rdvSlotsOpen(rdv) ? (
        <div className="flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-200"><CalendarClock className="h-7 w-7" /></div>
      ) : (
        <div className="flex h-[58px] w-[58px] shrink-0 flex-col items-center justify-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-gray-800 dark:text-brand-300">
          <span className="text-xl font-bold leading-6">{rdv.appointmentAt.getDate()}</span>
          <span className="text-[11px] font-semibold uppercase">{monthShort(rdv.appointmentAt)}</span>
        </div>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 truncate text-[16px] font-semibold">
          {showOwner && rdvIsOrganizer(rdv) && <Crown className="h-4 w-4 shrink-0 text-brand-600" />}
          {rdvVisibility(rdv) !== "private" && (rdvVisibility(rdv) === "public" ? <Globe2 className="h-4 w-4 shrink-0 text-brand-600" /> : <UsersRound className="h-4 w-4 shrink-0 text-brand-600" />)}
          <span className="truncate">{rdvDisplayTitle(rdv)}</span>
        </span>
        <span className="mt-1 flex items-center gap-1 truncate text-xs text-gray-500 dark:text-gray-400">
          {rdvSlotsOpen(rdv) ? t("dateToChoose") : dayLabel ? `${relativeDayLabel(rdv.appointmentAt)} · ${formatTime(rdv.appointmentAt)}` : formatTime(rdv.appointmentAt)}
          {rdv.location && <><span>·</span><MapPin className="h-3 w-3 shrink-0" /><span className="truncate">{rdv.location}</span></>}
          {rdv.photos.length > 0 && <><span>·</span><Camera className="h-3 w-3 shrink-0" />{rdv.photos.length}</>}
        </span>
      </span>
      <span className="flex shrink-0 flex-col items-end gap-1">
        {rdv.contacts.length > 0 && <AvatarStack people={rdv.contacts} size={26} max={3} />}
        {rdvIsTentative(rdv) ? (
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${toneClasses.amber.bg} ${toneClasses.amber.fg}`}>{t("rsvpPending")}</span>
        ) : showOwner ? (
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${toneClasses.brand.bg} ${toneClasses.brand.fg}`}>{rdvIsOrganizer(rdv) ? t("byYou") : t("youAreGuest")}</span>
        ) : showStatus ? (
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone.bg} ${tone.fg}`}>{rdv.status === "planifie" ? rdvPhaseLabel(phase) : rdvStatusLabel(rdv.status)}</span>
        ) : null}
      </span>
    </Link>
  );
}
