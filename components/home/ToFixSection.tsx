"use client";

import { CalendarClock, CalendarDays, CheckCircle2, CircleAlert, Crown, Hourglass } from "lucide-react";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQueries } from "@tanstack/react-query";
import { Card, SectionTitle } from "@/components/ui/Card";
import { InfoBox } from "@/components/ui/Feedback";
import { dataKeys, useEvent } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { bestSlots, type EventSlot, type Rendezvous, type SlotAnswer } from "@/lib/domain/models";
import { dayIso, formatDayMonth, formatTime } from "@/lib/domain/dates";
import { rdvDisplayTitle, rdvIsOrganizer, rdvSlotsOpen } from "@/lib/domain/models";
import { t } from "@/lib/i18n";

function answerRank(answer: SlotAnswer | null): number {
  return answer === "yes" ? 3 : answer === "maybe" ? 2 : answer === "no" ? 1 : 0;
}

function queriedSlots(rdvs: Rendezvous[]) {
  const open = rdvs.filter((rdv) => rdvSlotsOpen(rdv) && rdv.eventId);
  const queries = useQueries({
    queries: open.map((rdv) => ({
      queryKey: dataKeys.slots(rdv.eventId!),
      queryFn: () => api.listSlots(rdv.eventId!),
      enabled: Boolean(rdv.eventId),
    })),
  });
  return { open, queries };
}

export function ToFixSection({ planned }: { planned: Rendezvous[] }) {
  const { open, queries } = queriedSlots(planned);
  if (!open.length) return null;
  return (
    <section>
      <SectionTitle>{t("toFixTitle")}</SectionTitle>
      <div className="space-y-2">
        {open.map((rdv, index) => (
          <ToFixCard key={rdv.id} rdv={rdv} slots={queries[index]?.data ?? null} />
        ))}
      </div>
    </section>
  );
}

function ToFixCard({ rdv, slots }: { rdv: Rendezvous; slots: EventSlot[] | null }) {
  const router = useRouter();
  const event = useEvent(rdv.eventId ?? "").data;
  const organizer = rdvIsOrganizer(rdv);
  const voters = slots?.length ? Math.max(...slots.map((slot) => slot.yes + slot.maybe + slot.no)) : 0;
  const total = Math.max(0, (rdv.event?.memberCount ?? 1) - 1);
  const needsMe = slots === null
    ? !organizer
    : organizer
      ? total > 0 && voters >= total
      : slots.every((slot) => slot.myAnswer === null);
  const best = slots && organizer ? bestSlots(slots) : [];
  const unanswered = slots !== null && !organizer && slots.every((slot) => slot.myAnswer === null);
  const answeredYes = slots?.filter((slot) => slot.myAnswer === "yes").length ?? 0;
  const answeredMaybe = slots?.filter((slot) => slot.myAnswer === "maybe").length ?? 0;
  const cardClass = needsMe
    ? "border-amber-300 bg-amber-50/60 dark:border-amber-900 dark:bg-amber-950/20"
    : "border-gray-200 bg-gray-50 dark:border-gray-800 dark:bg-gray-900";
  const iconClass = needsMe
    ? "border-amber-500 text-amber-700 dark:text-amber-300"
    : "border-gray-400 text-gray-500";
  const statusIcon = organizer
    ? needsMe
      ? <CalendarDays className="mt-0.5 h-4 w-4 shrink-0" />
      : <Hourglass className="mt-0.5 h-4 w-4 shrink-0" />
    : unanswered
      ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
      : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />;
  const statusText = slots === null
    ? organizer
      ? t("dateYouSet")
      : event?.organizerName
        ? t("dateConfirmedBy", { name: event.organizerName })
        : t("dateToChoose")
    : organizer
      ? `${t(needsMe ? "yourTurnToChoose" : "waitingForAnswers")} · ${t("answeredCount", { n: voters, nTotal: Math.max(total, voters) })}${best.length === 1 ? ` · ${t("bestShort")} ${formatDayMonth(best[0].startsAt)}` : ""}`
      : unanswered
        ? t("yourTurnToAnswer", { n: slots.length })
        : `${t("availabilitySentShort", { nYes: answeredYes, nMaybe: answeredMaybe })} · ${t("waitingForOrganizer")}`;

  return (
    <button type="button" onClick={() => router.push(`/rdv/${rdv.id}`)} className="w-full text-left">
      <Card className={`border ${cardClass}`}>
        <div className="flex items-start gap-3">
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 ${iconClass}`}>
            <CalendarClock className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1 font-bold text-gray-900 dark:text-gray-100">
              {organizer && <Crown className="h-4 w-4 shrink-0 text-brand-600" />}
              <span className="truncate">{rdvDisplayTitle(rdv)}</span>
            </span>
            <span className={`mt-1 flex items-start gap-1.5 text-sm ${needsMe ? "font-semibold text-amber-800 dark:text-amber-200" : "text-gray-500"}`}>
              {statusIcon}
              <span>{statusText}</span>
            </span>
            {slots && <span className="mt-1 block text-xs text-gray-500">{t("nSlots", { n: slots.length })}</span>}
          </span>
        </div>
      </Card>
    </button>
  );
}

export function ProposedSlotsForDay({ planned, day, showEmpty = false }: { planned: Rendezvous[]; day: Date; showEmpty?: boolean }) {
  const router = useRouter();
  const { open, queries } = queriedSlots(planned);
  const items = useMemo(() => open.flatMap((rdv, index) =>
    (queries[index]?.data ?? [])
      .filter((slot) => slot.startsAt.toDateString() === day.toDateString())
      .map((slot) => ({ rdv, slot })),
  ), [day, open, queries]);
  if (!items.length) {
    return showEmpty ? <p className="mt-3 text-center text-sm text-gray-500">{t("nothingThatDay")}</p> : null;
  }
  return (
    <section>
      <SectionTitle>{t("legendProposed")}</SectionTitle>
      <Card className="space-y-2">
        {items.map(({ rdv, slot }) => {
          const answer = rdvIsOrganizer(rdv) ? "yes" : slot.myAnswer;
          const label = rdvIsOrganizer(rdv)
            ? t("youProposed")
            : `${t("yourAnswerShort")} ${answer
              ? t(answer === "yes" ? "slotYes" : answer === "maybe" ? "slotMaybe" : "slotNo")
              : t("notAnswered")}`;
          return (
            <button
              key={`${rdv.id}:${slot.id}`}
              type="button"
              onClick={() => router.push(`/rdv/${rdv.id}`)}
              className="flex w-full items-center gap-3 rounded-xl bg-gray-50 p-3 text-left dark:bg-gray-800"
            >
              <CalendarClock
                className={`h-5 w-5 shrink-0 ${
                  answer === "yes"
                    ? "text-emerald-600"
                    : answer === "maybe"
                      ? "text-amber-600"
                      : answer === "no"
                        ? "text-red-600"
                        : "text-gray-500"
                }`}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{formatTime(slot.startsAt)} · {rdvDisplayTitle(rdv)}</span>
                <span className="text-xs text-gray-500">{t("proposedSlot")}</span>
              </span>
              <span className="text-xs text-gray-500">{label}</span>
            </button>
          );
        })}
      </Card>
    </section>
  );
}

export function heldAnswer(slots: EventSlot[], rdv: Rendezvous): SlotAnswer | null {
  const answer = rdvIsOrganizer(rdv) ? "yes" : null;
  return slots.reduce<SlotAnswer | null>((strongest, slot) => {
    const mine = answer ?? slot.myAnswer;
    return answerRank(mine) > answerRank(strongest) ? mine : strongest;
  }, null);
}

export function HeldDayWarning({ planned, day, exceptRdv }: { planned: Rendezvous[]; day: Date; exceptRdv?: string }) {
  const { open, queries } = queriedSlots(planned);
  const warning = open.flatMap((rdv, index) =>
    (queries[index]?.data ?? [])
      .filter((slot) => dayIso(slot.startsAt) === dayIso(day))
      .filter((slot) => rdvIsOrganizer(rdv) || slot.myAnswer === "yes" || slot.myAnswer === "maybe")
      .map((slot) => ({ rdv, slot })),
  ).find(({ rdv }) => rdv.id !== exceptRdv);
  if (!warning) return null;
  return (
    <div className="mt-2">
      <InfoBox tone="amber">
        {t("heldDayWarning", { title: rdvDisplayTitle(warning.rdv), time: formatTime(warning.slot.startsAt) })}
      </InfoBox>
    </div>
  );
}
