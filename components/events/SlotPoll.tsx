"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, Check, CircleHelp, Star, Trophy, X } from "lucide-react";
import { Button, Card, ConfirmSheet, ErrorCard, ListSkeleton, SectionTitle } from "@/components/ui";
import { api } from "@/lib/data/api";
import { dataKeys, refreshEventData, useEventSlots } from "@/lib/data/queries";
import { bestSlots, type EventSlot, type Rsvp, type SlotAnswer } from "@/lib/domain/models";
import { formatDayTime, formatDayMonth, formatTime } from "@/lib/domain/dates";
import { t } from "@/lib/i18n";
import { errorMessage } from "@/lib/errors";
import { useToast } from "@/components/ui";

const drafts = new Map<string, Record<string, SlotAnswer>>();
export function hasAvailabilityDraft(eventId: string): boolean {
  const answers = drafts.get(eventId);
  return Boolean(answers && Object.keys(answers).length);
}

export async function saveAvailabilityDraft(eventId: string, client: ReturnType<typeof useQueryClient>): Promise<Rsvp> {
  const slots = client.getQueryData<EventSlot[]>(dataKeys.slots(eventId)) ?? [];
  const draft = drafts.get(eventId) ?? {};
  const answers = Object.fromEntries(slots.map((slot) => [slot.id, draft[slot.id] ?? slot.myAnswer ?? "maybe"]));
  await api.submitAvailability(eventId, answers);
  drafts.delete(eventId);
  await refreshEventData(client);
  return Object.values(answers).includes("yes") ? "accepted" : Object.values(answers).every((item) => item === "no") ? "declined" : "pending";
}

export function discardAvailabilityDraft(eventId: string): void {
  drafts.delete(eventId);
}

export function getAvailabilityDraftOutcome(eventId: string, client: ReturnType<typeof useQueryClient>): Rsvp {
  const slots = client.getQueryData<EventSlot[]>(dataKeys.slots(eventId)) ?? [];
  const draft = drafts.get(eventId) ?? {};
  const answers = slots.map((slot) => draft[slot.id] ?? slot.myAnswer ?? "maybe");
  return answers.includes("yes") ? "accepted" : answers.length > 0 && answers.every((item) => item === "no") ? "declined" : "pending";
}

export function SlotPoll({
  eventId,
  isOrganizer,
  members,
  currentRsvp,
}: {
  eventId: string;
  isOrganizer: boolean;
  members: number;
  currentRsvp?: Rsvp | null;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const query = useEventSlots(eventId);
  const [draft, setDraft] = useState<Record<string, SlotAnswer>>(() => drafts.get(eventId) ?? {});
  const [choose, setChoose] = useState<EventSlot | null>(null);
  const [busy, setBusy] = useState(false);

  const updateDraft = (slot: EventSlot, answer: SlotAnswer) => {
    const next = answer === slot.myAnswer
      ? Object.fromEntries(Object.entries(draft).filter(([id]) => id !== slot.id))
      : { ...draft, [slot.id]: answer };
    setDraft(next);
    if (Object.keys(next).length) drafts.set(eventId, next);
    else drafts.delete(eventId);
  };
  const slots = query.data ?? [];
  const merged = slots.map((slot) => draft[slot.id] ?? slot.myAnswer ?? "maybe");
  const answer: Rsvp = merged.includes("yes") ? "accepted" : merged.every((item) => item === "no") ? "declined" : "pending";
  const unsent = slots.some((slot) => draft[slot.id] !== undefined && draft[slot.id] !== slot.myAnswer);
  const best = bestSlots(slots);

  const submit = async () => {
    setBusy(true);
    try {
      await api.submitAvailability(eventId, Object.fromEntries(slots.map((slot) => [slot.id, draft[slot.id] ?? slot.myAnswer ?? "maybe"])));
      discardAvailabilityDraft(eventId);
      setDraft({});
      await refreshEventData(queryClient);
      toast.success(isOrganizer ? t("availabilitySaved") : answer === "accepted" ? t("availabilitySentGoing") : answer === "declined" ? t("availabilitySentDeclined") : t("availabilitySaved"));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const confirmChoose = async () => {
    if (!choose) return;
    setBusy(true);
    try {
      await api.chooseSlot(choose.id);
      await refreshEventData(queryClient);
      toast.success(t("slotChosen"));
      setChoose(null);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mt-6">
      <SectionTitle>{t("slotsPollTitle")}</SectionTitle>
      {query.isLoading ? <ListSkeleton rows={2} /> : query.error ? <ErrorCard error={query.error} onRetry={() => void query.refetch()} /> : (
        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">{t(isOrganizer ? "slotsPollHelpOrganizer" : "slotsPollHelp")}</p>
          <Card className="divide-y divide-gray-100 p-0 dark:divide-gray-800">
            {slots.map((slot) => (
              <SlotRow
                key={slot.id}
                slot={slot}
                selected={draft[slot.id] ?? slot.myAnswer}
                best={best.some((item) => item.id === slot.id)}
                organizer={isOrganizer}
                members={members}
                onAnswer={(value) => updateDraft(slot, value)}
                onChoose={() => setChoose(slot)}
              />
            ))}
          </Card>
          {!isOrganizer && (unsent || slots.every((slot) => slot.myAnswer === null)) && (
            <Card className="border-brand-200 bg-brand-50 dark:border-brand-900 dark:bg-brand-950/50">
              <div className="flex items-center gap-2 text-sm"><span>{t("yourAnswer")}</span><strong>{t(answer === "accepted" ? "rsvpAccepted" : answer === "declined" ? "rsvpDeclined" : "rsvpPending")}</strong></div>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{t(answer === "accepted" ? "outcomeGoing" : answer === "declined" ? "outcomeDeclined" : "outcomeMaybe")}</p>
              <Button full variant={answer === "declined" ? "danger" : "primary"} loading={busy} className="mt-3" onClick={() => void submit()}>{t(answer === "declined" ? "confirmAndDecline" : "confirmAvailability")}</Button>
            </Card>
          )}
          {!isOrganizer && !unsent && currentRsvp && <p className="text-sm text-gray-500">{t("availabilitySent")}</p>}
          <Card className={`${best.length ? "bg-emerald-50 dark:bg-emerald-950/40" : "bg-gray-50 dark:bg-gray-800"}`}>
            <div className="flex items-center gap-2 font-semibold">
              {best.length ? <Trophy className="h-5 w-5 text-emerald-700 dark:text-emerald-300" /> : <CalendarCheck className="h-5 w-5 text-gray-500" />}
              {t(best.length === 0 ? "slotsNoVotes" : best.length === 1 ? "bestSlot" : "bestSlotsTie")}
            </div>
            {best.length === 0 ? <p className="mt-1 text-sm">{t(isOrganizer ? "slotsWaitOrganizer" : "slotsWaitMember")}</p> : (
              <div className="mt-2 space-y-1">
                {best.map((slot) => <p key={slot.id} className="text-sm">{formatDayTime(slot.startsAt)} · {t("slotCounts", { nYes: slot.yes, nMaybe: slot.maybe })}</p>)}
                {isOrganizer && best.length === 1 && <Button full className="mt-2" onClick={() => setChoose(best[0])}>{t("chooseThisSlot")}</Button>}
                {!isOrganizer && <p className="text-sm">{t("slotsOrganizerDecides")}</p>}
              </div>
            )}
          </Card>
        </div>
      )}
      <ConfirmSheet
        open={choose !== null}
        onClose={() => setChoose(null)}
        onConfirm={confirmChoose}
        title={t("chooseSlotTitle", { when: choose ? formatDayTime(choose.startsAt) : "" })}
        message={t("chooseSlotMessage")}
        confirmLabel={t("chooseThisSlot")}
      />
    </section>
  );
}

function SlotRow({
  slot,
  selected,
  best,
  organizer,
  members,
  onAnswer,
  onChoose,
}: {
  slot: EventSlot;
  selected: SlotAnswer | null;
  best: boolean;
  organizer: boolean;
  members: number;
  onAnswer(answer: SlotAnswer): void;
  onChoose(): void;
}) {
  const counts = [
    { key: "yes", count: slot.yes, names: slot.yesNames, color: "bg-emerald-500", label: t("slotYesCount", { n: slot.yes }) },
    { key: "maybe", count: slot.maybe, names: slot.maybeNames, color: "bg-amber-500", label: t("slotMaybeCount", { n: slot.maybe }) },
    { key: "no", count: slot.no, names: slot.noNames, color: "bg-red-500", label: t("slotNoCount", { n: slot.no }) },
  ] as const;
  const total = Math.max(1, members - 1, slot.yes + slot.maybe + slot.no);
  const changed = selected !== slot.myAnswer;
  return (
    <div className="p-3.5">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{formatDayMonth(slot.startsAt)} {best && <Star className="inline h-4 w-4 fill-amber-500 text-amber-500" />}</p>
          <p className="text-sm text-gray-500">{formatTime(slot.startsAt)} {changed && <span className="font-semibold text-brand-700">{t("notSentYet")}</span>}</p>
        </div>
        {!organizer ? (
          <div className="flex gap-1">
            {(["yes", "maybe", "no"] as const).map((value) => {
              const Icon = value === "yes" ? Check : value === "maybe" ? CircleHelp : X;
              return <button key={value} type="button" aria-label={t(value === "yes" ? "slotYes" : value === "maybe" ? "slotMaybe" : "slotNo")} aria-pressed={selected === value} onClick={() => onAnswer(value)} className={`flex h-9 w-9 items-center justify-center rounded-full ${selected === value ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"}`}><Icon className="h-4 w-4" /></button>;
            })}
          </div>
        ) : <Button size="sm" variant={best ? "primary" : "secondary"} onClick={onChoose}>{t("choose")}</Button>}
      </div>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
        {counts.filter((item) => item.count).map((item) => <span key={item.key} className={item.color} style={{ width: `${item.count / total * 100}%` }} />)}
        {total > slot.yes + slot.maybe + slot.no && <span className="bg-gray-200 dark:bg-gray-700" style={{ width: `${(total - slot.yes - slot.maybe - slot.no) / total * 100}%` }} />}
      </div>
      {counts.some((item) => item.count) ? (
        <div className="mt-2 space-y-0.5">
          {counts.filter((item) => item.count && item.names.length).map((item) => <p key={item.key} className="text-xs text-gray-600 dark:text-gray-300"><strong>{item.label}:</strong> {item.names.join(", ")}</p>)}
        </div>
      ) : <p className="mt-2 text-xs text-gray-500">{t("slotNoAnswerYet")}</p>}
    </div>
  );
}
