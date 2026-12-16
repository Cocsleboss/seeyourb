"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarClock, CalendarDays, Ellipsis, ExternalLink, Flag, MapPin, Share2, Users } from "lucide-react";
import { PlaceMap } from "@/components/maps";
import { Avatar, Button, Card, ConfirmSheet, ErrorCard, InfoBox, ListSkeleton, Page, SectionTitle, Sheet, TopBar, useToast } from "@/components/ui";
import { ReportSheet } from "@/components/events/Moderation";
import { PartnerAdSlot } from "@/components/ads/PartnerAds";
import { RsvpButtons } from "@/components/rdv/Rsvp";
import { api } from "@/lib/data/api";
import { refreshEventData, useContacts, useEvent, useJoinEvent, useParticipants, useProfile } from "@/lib/data/queries";
import { feedEventDisplayTitle, feedEventJoined, type Rsvp } from "@/lib/domain/models";
import { formatDayTime } from "@/lib/domain/dates";
import { handle } from "@/lib/domain/text";
import { errorMessage } from "@/lib/errors";
import { eventLink } from "@/lib/links";
import { t } from "@/lib/i18n";

export function EventPreview({ id }: { id: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const toast = useToast();
  const eventQuery = useEvent(id);
  const event = eventQuery.data;
  const contacts = useContacts();
  const profile = useProfile();
  const participants = useParticipants(id);
  const join = useJoinEvent();
  const [answer, setAnswer] = useState<Rsvp | null>(null);
  const [menu, setMenu] = useState(false);
  const [report, setReport] = useState(false);
  const [block, setBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (event && feedEventJoined(event) && event.myRdvId) router.replace(`/rdv/${event.myRdvId}`);
  }, [event, router]);

  const send = async (value: Rsvp) => {
    setAnswer(value);
    try {
      const rdvId = await join.mutateAsync({ eventId: id, answer: value });
      await refreshEventData(queryClient);
      if (value !== "declined" && rdvId) router.replace(`/rdv/${rdvId}`);
      else toast.success(t(value === "declined" ? "notGoingToast" : value === "accepted" ? "joinedToast" : "rsvpToastPending"));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally { setAnswer(null); }
  };
  const share = async () => {
    const link = eventLink(id);
    try {
      if (navigator.share) await navigator.share({ text: t("shareEventText", { title: event ? feedEventDisplayTitle(event) : "", link }) });
      else { await navigator.clipboard.writeText(link); toast.success(t("linkCopied")); }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast.error(errorMessage(error));
    }
  };
  const moderate = async (action: "mute" | "unmute" | "mutePerson" | "unmutePerson") => {
    if (!event) return;
    setBusy(true);
    try {
      if (action === "mute") await api.muteEvent(event.id);
      else if (action === "unmute") await api.unmuteEvent(event.id);
      else if (action === "mutePerson") await api.muteUser(event.organizerId);
      else await api.unmuteUser(event.organizerId);
      await refreshEventData(queryClient);
      if (action === "mute" || action === "unmute") toast.success(t(action === "mute" ? "eventMuted" : "eventUnmuted"));
      else toast.success(t(action === "mutePerson" ? "personMuted" : "personUnmuted", { name: event.organizerName }));
      setMenu(false);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally { setBusy(false); }
  };
  const blockOrganizer = async () => {
    if (!event) return;
    setBusy(true);
    try {
      const contact = contacts.data?.find((item) => item.linkedUserId === event.organizerId);
      if (contact) await api.deleteContact(contact);
      await api.blockUser(event.organizerId);
      await refreshEventData(queryClient);
      router.replace("/");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally { setBusy(false); }
  };
  const organizerContact = contacts.data?.find((item) => item.linkedUserId === event?.organizerId);
  const blockMessage = [t("blockMessage"), organizerContact ? t("blockContactDeleted", { name: organizerContact.name }) : null].filter(Boolean).join("\n\n");
  if (eventQuery.isLoading) return <><TopBar title={t("rdvGeneric")} back /><Page><ListSkeleton rows={5} /></Page></>;
  if (eventQuery.error) return <><TopBar title={t("rdvGeneric")} back /><Page><ErrorCard error={eventQuery.error} onRetry={() => void eventQuery.refetch()} /></Page></>;
  if (!event) return <>
    <TopBar title={t("errEventNotVisible")} back />
    <Page>
      <InfoBox tone="red">{t("errEventNotVisible")}</InfoBox>
      <Button full className="mt-4" onClick={() => router.replace("/")}>{t("backToHome")}</Button>
    </Page>
  </>;

  const title = feedEventDisplayTitle(event);
  const attendees = participants.data?.filter((person) => person.userId !== event.organizerId && person.userId !== profile.data?.id) ?? [];
  return <>
    <TopBar title={title} back helpTips={["eventRsvp", "eventPollGuest", "eventPeople", "eventMenu"]} right={!event.isMine ? <Button variant="ghost" size="sm" aria-label={t("moreActions")} onClick={() => setMenu(true)}><Ellipsis /></Button> : undefined} />
    <Page>
      <Card>
        <div className="flex flex-wrap gap-2"><span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-950 dark:text-brand-200">{t(event.visibility === "public" ? "visPublic" : event.visibility === "contacts" ? "visContacts" : "visPrivate")}</span>{event.status === "annule" && <span className="rounded-full bg-red-100 px-3 py-1 text-xs text-red-700">{t("statusCancelled")}</span>}</div>
        <h2 className="mt-4 text-2xl font-extrabold leading-tight">{title}</h2>
        <p className="mt-3 flex items-center gap-2">{event.slotsOpen ? <CalendarClock className="h-5 w-5" /> : <CalendarDays className="h-5 w-5" />}{event.slotsOpen ? t("dateConfirmedBy", { name: event.organizerName }) : formatDayTime(event.appointmentAt)}</p>
        {event.location && <p className="mt-2 flex items-center gap-2"><MapPin className="h-5 w-5" />{event.location}</p>}
        {event.lat !== null && event.lng !== null && <div className="mt-3"><PlaceMap lat={event.lat} lng={event.lng} label={event.location ?? title} /></div>}
        {event.link && <SafeLink link={event.link} />}
        <ProfileLink username={event.organizerUsername} className="mt-4 flex items-center gap-2">
          <Avatar name={event.organizerName} userId={event.organizerId} size={36} />
          <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{t("organizedBy", { name: event.organizerName })}</span>{event.organizerUsername && <span className="text-xs text-gray-500">{handle(event.organizerUsername)}</span>}</span>
          <span className="inline-flex items-center gap-1 text-sm text-gray-500"><Users className="h-4 w-4" />{t("nGoing", { n: event.going })}</span>
        </ProfileLink>
        {event.description && <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed">{event.description}</p>}
      </Card>
      {event.visibility === "public" && <div className="mt-4"><PartnerAdSlot placement="publicEvent" lat={event.lat} lng={event.lng} /></div>}
      {participants.isLoading ? <div className="mt-4"><ListSkeleton rows={2} /></div> : participants.error ? <div className="mt-4"><ErrorCard error={participants.error} onRetry={() => void participants.refetch()} /></div> : attendees.length ? (
        <section className="mt-5">
          <SectionTitle>{t("participants")}</SectionTitle>
          <Card className="p-0">
            {attendees.slice(0, 8).map((person) => (
              <ProfileLink key={person.userId} username={person.username} className="flex items-center gap-3 border-b border-gray-100 px-4 py-2.5 last:border-0 dark:border-gray-800">
                <Avatar name={person.name} userId={person.userId} size={38} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{person.name}</span>
                  {person.username && <span className="text-xs text-gray-500">{handle(person.username)}</span>}
                </span>
                {person.role === "pending" && <span className="text-xs text-amber-700">{t("rsvpPending")}</span>}
                {person.isFriend && <span className="text-xs text-gray-500">{t("alreadyFriends")}</span>}
              </ProfileLink>
            ))}
            {attendees.length > 8 && (
              <p className="px-4 py-3 text-center text-xs text-gray-500">
                {t("andNMore", { n: attendees.length - 8 })}
              </p>
            )}
          </Card>
        </section>
      ) : null}
      <section className="mt-5">
        {event.status === "annule" ? <InfoBox tone="red">{t("eventCancelledInfo")}</InfoBox> : <>
          <p className="mb-2 font-semibold">{t(event.slotsOpen ? "joinToVote" : "areYouComing")}</p>
          {event.slotsOpen ? <Button full size="lg" loading={answer !== null} onClick={() => void send("pending")}>{t("giveAvailability")}</Button> : <RsvpButtons value={event.myRsvp} busy={answer !== null} onAnswer={(value) => void send(value)} />}
          <p className="mt-2 text-xs text-gray-500">{t(event.visibility === "public" ? "joinPublicHint" : "joinFriendsHint")}</p>
        </>}
      </section>
    </Page>
    <Sheet open={menu} onClose={() => setMenu(false)} title={t("moreActions")}>
      <div className="space-y-2">
        {event.visibility === "public" && event.status !== "annule" && <Button full variant="secondary" onClick={() => void share()}><Share2 className="h-4 w-4" />{t("shareEvent")}</Button>}
        <Button full variant="secondary" disabled={busy} onClick={() => void moderate(event.mutedEvent ? "unmute" : "mute")}>{t(event.mutedEvent ? "unmuteEvent" : "muteEvent")}</Button>
        <Button full variant="secondary" disabled={busy} onClick={() => void moderate(event.mutedOrganizer ? "unmutePerson" : "mutePerson")}>{t(event.mutedOrganizer ? "unmutePerson" : "mutePerson", { name: event.organizerName })}</Button>
        <Button full variant="secondary" onClick={() => { setMenu(false); setReport(true); }}><Flag className="h-4 w-4" />{t("reportEvent")}</Button>
        <Button full variant="danger" onClick={() => { setMenu(false); setBlock(true); }}>{t("blockName", { name: event.organizerName })}</Button>
      </div>
    </Sheet>
    <ReportSheet open={report} onClose={() => setReport(false)} eventId={id} userId={event.organizerId} />
    <ConfirmSheet open={block} onClose={() => setBlock(false)} onConfirm={blockOrganizer} title={t("blockTitle", { name: event.organizerName })} message={blockMessage} confirmLabel={t("block")} danger />
  </>;
}

function ProfileLink({ username, className, children }: { username: string | null; className: string; children: ReactNode }) {
  return username
    ? <Link href={`/u/${username}`} className={className}>{children}</Link>
    : <div className={className}>{children}</div>;
}

function SafeLink({ link }: { link: string }) {
  let url: URL | null = null;
  try {
    const parsed = new URL(link);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") url = parsed;
  } catch { url = null; }
  return url ? <a className="mt-3 inline-flex items-center gap-2 break-all text-brand-700 dark:text-brand-300" href={url.href} target="_blank" rel="noopener noreferrer">{url.host}<ExternalLink className="h-4 w-4 shrink-0" /></a> : <p className="mt-3 break-all text-sm">{link}</p>;
}
