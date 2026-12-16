"use client";

import Link from "next/link";
import { CalendarClock, CalendarDays, MapPin, Users } from "lucide-react";
import { Avatar, Card, Chip } from "@/components/ui";
import { formatTime, relativeDayLabel } from "@/lib/domain/dates";
import { feedEventDisplayTitle, feedEventJoined, type FeedEvent } from "@/lib/domain/models";
import { t } from "@/lib/i18n";

export function FeedEventCard({ event }: { event: FeedEvent }) {
  const href = feedEventJoined(event) && event.myRdvId ? `/rdv/${event.myRdvId}` : `/event/${event.id}`;
  const when = event.slotsOpen ? t("dateToChoose") : `${relativeDayLabel(event.appointmentAt)} · ${formatTime(event.appointmentAt)}`;
  return (
    <Link href={href} className="block">
      <Card className="mb-2 flex gap-3 p-3.5 transition hover:border-brand-300 dark:hover:border-brand-800">
        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${event.slotsOpen ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300" : "bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300"}`}>
          {event.slotsOpen ? <CalendarClock className="h-6 w-6" /> : <CalendarDays className="h-6 w-6" />}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-bold text-gray-900 dark:text-gray-100">{feedEventDisplayTitle(event)}</h3>
          <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">{when}</p>
          {event.location && <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-gray-500 dark:text-gray-400"><MapPin className="h-3.5 w-3.5 shrink-0" />{event.location}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {event.isMine ? <Chip>{t("organizer")}</Chip> : <span className="flex items-center gap-1.5 text-xs font-medium"><Avatar name={event.organizerName} userId={event.organizerId} size={22} />{event.organizerName}</span>}
            <Chip><Users className="mr-1 inline h-3.5 w-3.5" />{t("nGoing", { n: event.going })}</Chip>
            {feedEventJoined(event) && !event.isMine && <Chip>{event.myRsvp === "pending" ? t("rsvpPending") : t("youreGoing")}</Chip>}
          </div>
        </div>
      </Card>
    </Link>
  );
}
