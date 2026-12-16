"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ErrorCard } from "@/components/ui/Feedback";
import { Card } from "@/components/ui/Card";
import { PhotoThumb } from "@/components/history/PhotoThumb";
import { useHistoryMonth } from "@/lib/data/queries";
import type { Rendezvous } from "@/lib/domain/models";
import { dayIso, monthLabel, today } from "@/lib/domain/dates";
import { t } from "@/lib/i18n";

export function HistoryCalendar() {
  const router = useRouter();
  const [month, setMonth] = useState(() => new Date(today().getFullYear(), today().getMonth(), 1));
  const history = useHistoryMonth(month);
  const byDay = useMemo(() => {
    const map = new Map<string, Rendezvous[]>();
    for (const rdv of history.data ?? []) {
      const key = dayIso(rdv.appointmentAt);
      map.set(key, [...(map.get(key) ?? []), rdv]);
    }
    return map;
  }, [history.data]);
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const lead = (first.getDay() + 6) % 7;
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cellCount = Math.ceil((lead + length) / 7) * 7;
  const weekdays = Array.from({ length: 7 }, (_, index) => new Intl.DateTimeFormat(undefined, { weekday: "narrow" }).format(new Date(2024, 0, index + 1)));
  const met = (history.data ?? []).filter((rdv) => rdv.status === "valide").length;
  const current = month.getFullYear() === today().getFullYear() && month.getMonth() === today().getMonth();
  return <Card className="space-y-3">
    <div className="flex items-center justify-between">
      <button type="button" aria-label={t("prevMonth")} onClick={() => setMonth((value) => new Date(value.getFullYear(), value.getMonth() - 1, 1))} className="rounded-full p-2 text-brand-700"><ChevronLeft className="h-5 w-5" /></button>
      <h2 className="font-bold text-gray-900 dark:text-gray-100">{monthLabel(month)}</h2>
      <button type="button" aria-label={t("nextMonth")} disabled={current} onClick={() => setMonth((value) => new Date(value.getFullYear(), value.getMonth() + 1, 1))} className="rounded-full p-2 text-brand-700 disabled:text-gray-300"><ChevronRight className="h-5 w-5" /></button>
    </div>
    <div className="grid grid-cols-7 text-center text-xs font-semibold text-gray-500">{weekdays.map((day, index) => <span key={index}>{day}</span>)}</div>
    <div className="grid grid-cols-7 gap-1">
      {Array.from({ length: cellCount }, (_, index) => {
        const number = index - lead + 1;
        if (number < 1 || number > length) return <span key={index} className="aspect-[0.8]" />;
        const date = new Date(month.getFullYear(), month.getMonth(), number);
        const events = byDay.get(dayIso(date)) ?? [];
        const selected = events.length > 0;
        const completed = events.some((event) => event.status === "valide");
        const photo = events.filter((event) => event.status === "valide").flatMap((event) => event.photos).at(0)
          ?? events.flatMap((event) => event.photos).at(0);
        return <button key={index} type="button" disabled={!selected} aria-label={t("calendarDayEvents", { n: events.length })} onClick={() => router.push(`/history/day/${dayIso(date)}`)} className={`relative aspect-[0.8] overflow-hidden rounded-lg ${date.toDateString() === today().toDateString() ? "ring-2 ring-brand-600" : ""} ${selected ? completed ? "bg-brand-600 text-white" : "bg-gray-100 dark:bg-gray-800" : "text-gray-500"}`}>
          {photo && <PhotoThumb path={photo.thumbPath ?? photo.storagePath} className="absolute inset-0 h-full w-full object-cover" />}
          <span className={`relative z-10 text-sm font-semibold ${photo ? "text-white drop-shadow" : ""}`}>{number}</span>
          {events.length > 1 && <span className="absolute bottom-1 right-1 z-10 rounded-full bg-black/60 px-1 text-[10px] text-white">{events.length}</span>}
        </button>;
      })}
    </div>
    {history.isError ? <ErrorCard error={history.error} onRetry={() => void history.refetch()} /> : <p className="text-center text-sm text-gray-500">{history.isLoading && !history.data ? t("loading") : met === 0 ? t("calendarNoneThisMonth") : t("calendarMetInMonth", { n: met, month: new Intl.DateTimeFormat(undefined, { month: "long" }).format(month) })}</p>}
  </Card>;
}
