"use client";

import { ChevronLeft, ChevronRight, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueries } from "@tanstack/react-query";
import { Card } from "@/components/ui/Card";
import { dataKeys, useHistory } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { rdvSlotsOpen, type Rendezvous, type SlotAnswer } from "@/lib/domain/models";
import { dayIso, dayOf, monthLabel, today } from "@/lib/domain/dates";
import { t } from "@/lib/i18n";
import { heldAnswer } from "@/components/home/ToFixSection";

const startWeek = (date: Date) => {
  const result = dayOf(date);
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
};
const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export function AgendaCalendar({
  planned,
  selected,
  onSelect,
}: {
  planned: Rendezvous[];
  selected: Date | null;
  onSelect(day: Date | null): void;
}) {
  const router = useRouter();
  const now = today();
  const [monthMode, setMonthMode] = useState(false);
  const [anchor, setAnchor] = useState(now);
  const history = useHistory();
  const open = planned.filter((rdv) => rdvSlotsOpen(rdv) && rdv.eventId);
  const slotQueries = useQueries({
    queries: open.map((rdv) => ({
      queryKey: dataKeys.slots(rdv.eventId!),
      queryFn: () => api.listSlots(rdv.eventId!),
      enabled: Boolean(rdv.eventId),
    })),
  });
  const counts = useMemo(() => {
    const result = new Map<string, { fixed: number; past: number; proposed: number; answer: SlotAnswer | null }>();
    for (const rdv of planned) {
      if (rdvSlotsOpen(rdv)) continue;
      const key = dayIso(rdv.appointmentAt);
      const current = result.get(key) ?? { fixed: 0, past: 0, proposed: 0, answer: null };
      current.fixed += 1;
      result.set(key, current);
    }
    for (const rdv of history.data ?? []) {
      if (rdv.status !== "valide" || dayOf(rdv.appointmentAt) >= dayOf(now)) continue;
      const key = dayIso(rdv.appointmentAt);
      const current = result.get(key) ?? { fixed: 0, past: 0, proposed: 0, answer: null };
      current.past += 1;
      result.set(key, current);
    }
    open.forEach((rdv, index) => {
      for (const slot of slotQueries[index]?.data ?? []) {
        const key = dayIso(slot.startsAt);
        const current = result.get(key) ?? { fixed: 0, past: 0, proposed: 0, answer: null };
        current.proposed += 1;
        const answer = heldAnswer([slot], rdv);
        const rank = (value: SlotAnswer | null) => value === "yes" ? 3 : value === "maybe" ? 2 : value === "no" ? 1 : 0;
        if (rank(answer) > rank(current.answer)) current.answer = answer;
        result.set(key, current);
      }
    });
    return result;
  }, [planned, history.data, now, open, slotQueries]);
  const days = useMemo(() => {
    if (!monthMode) {
      const start = startWeek(anchor);
      return Array.from({ length: 7 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));
    }
    const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const start = startWeek(first);
    const last = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0);
    const count = Math.ceil((last.getDate() + ((first.getDay() + 6) % 7)) / 7) * 7;
    return Array.from({ length: count }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));
  }, [anchor, monthMode]);
  const weekdays = Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(undefined, { weekday: "narrow" }).format(new Date(2024, 0, 1 + index)));
  const label = monthMode ? monthLabel(anchor) : `${days[0]?.getDate()} – ${new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(days[6])}`;
  const shift = (delta: number) => setAnchor(monthMode ? new Date(anchor.getFullYear(), anchor.getMonth() + delta, 1) : new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() + delta * 7));

  return (
    <Card className="px-2 py-2">
      <div className="flex items-center gap-1">
        <button type="button" aria-label={t(monthMode ? "prevMonth" : "prevWeek")} onClick={() => shift(-1)} className="rounded-full p-2 text-brand-700 hover:bg-gray-100 dark:text-brand-300 dark:hover:bg-gray-800"><ChevronLeft className="h-5 w-5" /></button>
        <button type="button" onClick={() => setAnchor(now)} className="min-w-0 flex-1 truncate text-center text-sm font-bold text-gray-900 dark:text-gray-100">{label}</button>
        <button type="button" aria-label={t(monthMode ? "nextMonth" : "nextWeek")} onClick={() => shift(1)} className="rounded-full p-2 text-brand-700 hover:bg-gray-100 dark:text-brand-300 dark:hover:bg-gray-800"><ChevronRight className="h-5 w-5" /></button>
        <button type="button" aria-label={t(monthMode ? "calendarWeek" : "calendarMonth")} onClick={() => {
          setMonthMode((value) => !value);
          if (monthMode) setAnchor(selected ?? now);
        }} className="rounded-full p-2 text-brand-700 hover:bg-gray-100 dark:text-brand-300 dark:hover:bg-gray-800">{monthMode ? <ChevronsDownUp className="h-4 w-4" /> : <ChevronsUpDown className="h-4 w-4" />}</button>
      </div>
      <div className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase text-gray-500">{weekdays.map((day, index) => <span key={index}>{day}</span>)}</div>
      <div className="mt-1 grid grid-cols-7 gap-y-1">
        {days.map((day) => {
          const key = dayIso(day);
          const count = counts.get(key) ?? { fixed: 0, past: 0, proposed: 0, answer: null };
          const past = dayOf(day) < dayOf(now);
          const chosen = selected !== null && sameDay(day, selected);
          const outside = monthMode && day.getMonth() !== anchor.getMonth();
          const hasEvents = count.fixed + count.past + count.proposed > 0;
          const answerTone = count.answer === "yes" ? "border-emerald-500" : count.answer === "maybe" ? "border-amber-500" : count.answer === "no" ? "border-red-500" : "border-gray-400";
          return <button key={key} type="button" disabled={past && !hasEvents} onClick={() => {
            if (past) router.push(`/history/day/${key}`);
            else onSelect(chosen ? null : day);
          }} className={`mx-0.5 flex h-11 flex-col items-center justify-center rounded-xl text-sm ${chosen ? "bg-brand-600 text-white" : sameDay(day, now) ? "border border-brand-600 font-bold text-brand-700 dark:text-brand-300" : past || outside ? "text-gray-400" : "text-gray-900 dark:text-gray-100"} ${past && !hasEvents ? "opacity-50" : ""}`}>
            <span className={`grid h-6 w-6 place-items-center rounded-full ${count.proposed ? `border-2 ${answerTone}` : ""}`}>{day.getDate()}</span>
            <span className="flex h-1.5 gap-0.5">{Array.from({ length: Math.min(3, count.fixed + count.past) }, (_, index) => <i key={index} className={`h-1 w-1 rounded-full ${chosen ? "bg-white" : index < count.fixed && !past ? "bg-brand-600" : "bg-gray-400"}`} />)}</span>
          </button>;
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-gray-500">
        <span className="flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-brand-600" />{t("legendFixed")}</span>
        <span className="flex items-center gap-1"><i className="grid h-2.5 w-2.5 place-items-center rounded-full bg-[conic-gradient(#10b981_33%,#f59e0b_0_66%,#ef4444_0)]"><i className="h-1.5 w-1.5 rounded-full bg-white dark:bg-gray-900" /></i>{t("legendProposed")}</span>
      </div>
    </Card>
  );
}
