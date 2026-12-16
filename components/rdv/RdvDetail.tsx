"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarClock, CalendarPlus, Ellipsis, ExternalLink, Flag, Link2, MapPin, Pencil, Share2, Trash2 } from "lucide-react";
import { openInMaps, PlaceMap } from "@/components/maps";
import { Avatar, Button, Card, ConfirmSheet, ErrorCard, InfoBox, ListSkeleton, Page, SectionTitle, Sheet, Textarea, Toggle, TopBar, useToast } from "@/components/ui";
import { EventChat } from "@/components/events/Chat";
import { EventShareSheet } from "@/components/events/EventShare";
import { ReportSheet } from "@/components/events/Moderation";
import { PartnerAdSlot } from "@/components/ads/PartnerAds";
import { SlotPoll, discardAvailabilityDraft, getAvailabilityDraftOutcome, hasAvailabilityDraft, saveAvailabilityDraft } from "@/components/events/SlotPoll";
import { PhotoSection } from "@/components/photos/PhotoSection";
import { PeopleSection } from "@/components/rdv/PeopleSection";
import { RsvpButtons } from "@/components/rdv/Rsvp";
import { RdvStatusActions } from "@/components/rdv/StatusActions";
import { TravelHint } from "@/components/rdv/TravelHint";
import { api } from "@/lib/data/api";
import { dataKeys, refreshEventData, useContacts, useDeleteRdv, useEvent, useFriends, useProfile, useRdv, useRdvInvites, useEventSlots } from "@/lib/data/queries";
import { rdvDisplayTitle, rdvIsOrganizer, rdvIsShared, rdvNeedsConfirmation, rdvSlotsOpen, rdvVisibility, type FeedEvent, type Rsvp } from "@/lib/domain/models";
import { calendarDaysBetween, formatDateLong, formatTime, relativeDayLabel, today } from "@/lib/domain/dates";
import { errorMessage } from "@/lib/errors";
import { capitalize } from "@/lib/domain/text";
import { eventLink } from "@/lib/links";
import { t } from "@/lib/i18n";
import { features } from "@/lib/config";

export function RdvDetail({ id, openShare = false }: { id: string; openShare?: boolean }) {
  const router = useRouter();
  const client = useQueryClient();
  const toast = useToast();
  const query = useRdv(id);
  const rdv = query.data;
  const eventQuery = useEvent(rdv?.eventId ?? "");
  const event = eventQuery.data;
  const contacts = useContacts();
  const profile = useProfile();
  const inviteQuery = useRdvInvites(id);
  const friendsQuery = useFriends();
  const slotsQuery = useEventSlots(rdv?.eventId ?? "");
  const remove = useDeleteRdv();
  const shareOpened = useRef(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [blockConfirm, setBlockConfirm] = useState(false);
  const [leaveConfirm, setLeaveConfirm] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (openShare && rdv?.eventId && rdvIsOrganizer(rdv) && !shareOpened.current) {
      shareOpened.current = true;
      setShareOpen(true);
    }
  }, [openShare, rdv]);
  useEffect(() => {
    if (window.location.hash === "#chat") document.getElementById("chat")?.scrollIntoView({ behavior: "smooth" });
  }, [rdv?.eventId]);
  useEffect(() => {
    if (rdv && !notesOpen) setNotes(rdv.notes ?? "");
  }, [rdv?.id, rdv?.notes, notesOpen]);

  const leave = () => {
    if (rdv?.eventId && hasAvailabilityDraft(rdv.eventId)) {
      setLeaveConfirm(true);
      return;
    }
    router.back();
  };
  if (query.isLoading) return <><TopBar title={t("rdvGeneric")} back /><Page><ListSkeleton rows={5} /></Page></>;
  if (query.error) return <><TopBar title={t("rdvGeneric")} back onBack={leave} /><Page><ErrorCard error={query.error} onRetry={() => void query.refetch()} /></Page></>;
  if (!rdv) return <>
    <TopBar title={t("errRdvNotFound")} back onBack={leave} />
    <Page>
      <InfoBox tone="red">{t("errRdvNotFound")}</InfoBox>
      <Button full className="mt-4" onClick={() => router.replace("/")}>{t("backToHome")}</Button>
    </Page>
  </>;

  const organizer = rdvIsOrganizer(rdv);
  const shared = rdvIsShared(rdv);
  const title = rdvDisplayTitle(rdv);
  const publicEvent = rdvVisibility(rdv) === "public";
  const location = rdv.location;
  const profileUrl = event?.organizerUsername ? `/u/${event.organizerUsername}` : null;
  const profileEventsMode = profile.data?.publicProfile ? profile.data.publicEvents : "none";
  const showRelativeDay = !rdvSlotsOpen(rdv) && Math.abs(calendarDaysBetween(today(), rdv.appointmentAt)) <= 1;
  const invitation = inviteQuery.data?.find((item) => item.toRdvId === rdv.id);
  const inviter = invitation && friendsQuery.data?.find((friend) => friend.userId === invitation.fromUser);
  const changeRsvp = async (answer: Rsvp) => {
    const invite = inviteQuery.data?.find((item) => item.toRdvId === rdv.id);
    setBusy(true);
    try {
      if (invite) await api.respondRdvInvite(invite.id, answer);
      else if (rdv.eventId) await api.joinEvent(rdv.eventId, answer);
      else return;
      await refreshEventData(client);
      toast.success(t(answer === "accepted" ? "rsvpToastAccepted" : answer === "declined" ? "rsvpToastDeclined" : "rsvpToastPending"));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally { setBusy(false); }
  };
  const saveAndLeave = async () => {
    if (!rdv?.eventId) return;
    setBusy(true);
    try {
      const answer = await saveAvailabilityDraft(rdv.eventId, client);
      toast.success(t(rdvIsOrganizer(rdv) ? "availabilitySaved" : answer === "accepted" ? "availabilitySentGoing" : answer === "declined" ? "availabilitySentDeclined" : "availabilitySaved"));
      setLeaveConfirm(false);
      router.back();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally { setBusy(false); }
  };
  const leaveWithoutSending = () => {
    if (rdv?.eventId) discardAvailabilityDraft(rdv.eventId);
    setLeaveConfirm(false);
    router.back();
  };
  const availabilityOutcome = rdv?.eventId ? getAvailabilityDraftOutcome(rdv.eventId, client) : "pending";
  const blockMessage = event
    ? [t("blockMessage"), contacts.data?.find((contact) => contact.linkedUserId === event.organizerId) ? t("blockContactDeleted", { name: contacts.data.find((contact) => contact.linkedUserId === event.organizerId)!.name }) : null].filter(Boolean).join("\n\n")
    : t("blockMessage");
  const linkUrl = (() => {
    if (!rdv.event?.link) return null;
    try {
      const url = new URL(rdv.event.link);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : null;
    } catch { return null; }
  })();
  const saveNotes = async () => {
    setBusy(true);
    try {
      await api.setRdvNotes(rdv.id, notes);
      await client.invalidateQueries({ queryKey: dataKeys.rdv(rdv.id) });
      toast.success(t("save"));
      setNotesOpen(false);
    } catch (error) { toast.error(errorMessage(error)); } finally { setBusy(false); }
  };
  const deleteRdv = async () => {
    try {
      await remove.mutateAsync(rdv);
      toast.success(t("rdvDeleted"));
      router.replace("/");
    } catch (error) { toast.error(errorMessage(error)); }
  };
  const addToCalendar = () => {
    const end = new Date(rdv.appointmentAt.getTime() + 60 * 60 * 1000);
    const escape = (value: string) => value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
    const description = [rdv.contacts.length ? t("withNames", { names: rdv.contacts.map((contact) => contact.name).join(", ") }) : "", rdv.notes ?? ""].filter(Boolean).join("\n\n");
    const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SeeU//Rendez-vous//EN", "BEGIN:VEVENT", `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`, `DTSTART:${rdv.appointmentAt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`, `DTEND:${end.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`, `SUMMARY:${escape(title)}`, ...(location ? [`LOCATION:${escape(location)}`] : []), ...(description ? [`DESCRIPTION:${escape(description)}`] : []), "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${title.replace(/[^a-z0-9-_]+/gi, "-")}.ics`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  const sharePublic = async () => {
    if (!rdv.eventId) return;
    const link = eventLink(rdv.eventId);
    try {
      if (navigator.share) await navigator.share({ text: t("shareEventText", { title, link }) });
      else { await navigator.clipboard.writeText(link); toast.success(t("linkCopied")); }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      try { await navigator.clipboard.writeText(link); toast.success(t("linkCopied")); }
      catch (copyError) { toast.error(errorMessage(copyError)); }
    }
  };
  const moderate = async (action: "mute" | "unmute") => {
    if (!event) return;
    setBusy(true);
    try {
      if (action === "mute") await api.muteEvent(event.id);
      else await api.unmuteEvent(event.id);
      await refreshEventData(client);
      toast.success(t(action === "mute" ? "eventMuted" : "eventUnmuted"));
      setMenuOpen(false);
    } catch (error) { toast.error(errorMessage(error)); } finally { setBusy(false); }
  };
  const blockOrganizer = async () => {
    if (!event) return;
    setBusy(true);
    try {
      const contact = contacts.data?.find((item) => item.linkedUserId === event.organizerId);
      if (contact) await api.deleteContact(contact);
      await api.blockUser(event.organizerId);
      await refreshEventData(client);
      router.replace("/");
    } catch (error) { toast.error(errorMessage(error)); } finally { setBusy(false); }
  };
  const shareSheet = rdv.eventId ? <EventShareSheet eventId={rdv.eventId} title={title} isOrganizer={organizer} open={shareOpen} onClose={() => setShareOpen(false)} /> : null;

  return <>
    <TopBar title={title} back onBack={leave} helpTips={["eventEdit", "eventMenu", "eventRsvp", "eventDidItHappen", "eventPollGuest", "eventPollOrganizer", "eventChat", "eventPeople", "eventViaLink", "eventPhotos", "eventNotes"]} right={<>
      {organizer && <Button size="sm" variant="ghost" aria-label={t("edit")} onClick={() => router.push(`/rdv/${id}/edit`)}><Pencil className="h-4 w-4" /></Button>}
      {shared && <Button size="sm" variant="ghost" aria-label={t("moreActions")} onClick={() => setMenuOpen(true)}><Ellipsis className="h-5 w-5" /></Button>}
    </>} />
    <Page>
      {!rdvSlotsOpen(rdv) && rdv.rsvp && <Card className="mb-4 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40">
        <p className="font-semibold">{inviter ? t("proposedBy", { name: inviter.displayName }) : event ? t("organizedBy", { name: event.organizerName }) : t("invitedByFriend")}</p>
        <p className="my-2 text-sm">{t(rdv.rsvp === "pending" ? "rsvpPendingHelp" : rdv.rsvp === "accepted" ? "rsvpAcceptedHelp" : "rsvpDeclinedHelp")}</p>
        <RsvpButtons value={rdv.rsvp} busy={busy} onAnswer={(answer) => void changeRsvp(answer)} />
      </Card>}
      {rdvNeedsConfirmation(rdv) && <Card className="mb-4 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40"><h2 className="mb-3 font-bold">{t("didItHappen")}</h2><RdvStatusActions rdv={rdv} /></Card>}

      <RdvSummaryCard
        rdv={rdv}
        event={event}
        title={title}
        organizer={organizer}
        shared={shared}
        publicEvent={publicEvent}
        location={location}
        linkUrl={linkUrl}
        profileUrl={profileUrl}
        showRelativeDay={showRelativeDay}
        onOpenLocation={() => {
          if (rdv.event?.lat !== null && rdv.event?.lat !== undefined && rdv.event.lng !== null) {
            openInMaps(rdv.event.lat, rdv.event.lng, location ?? "");
          } else if (location) {
            window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`, "_blank", "noopener,noreferrer");
          }
        }}
      />

      {features.publicEvents && publicEvent && organizer && rdv.status === "planifie" && rdv.rsvp !== "declined" && (
        <Card className="mt-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">{t("showOnProfile")}</p>
              <p className="text-xs text-gray-500">
                {t(profileEventsMode === "all" ? "showOnProfileSubAll" : profileEventsMode === "selected" ? "showOnProfileSub" : "showOnProfileSubOff")}
              </p>
            </div>
            <Toggle
              checked={profileEventsMode === "all" || rdv.showOnProfile}
              disabled={profileEventsMode === "all"}
              onChange={async (checked) => {
                try {
                  await api.setShowOnProfile(rdv.id, checked);
                  await client.invalidateQueries({ queryKey: dataKeys.rdv(rdv.id) });
                } catch (error) {
                  toast.error(errorMessage(error));
                }
              }}
            />
          </div>
        </Card>
      )}
      <TravelHint rdv={rdv} />
      {rdvSlotsOpen(rdv) && rdv.eventId && <SlotPoll eventId={rdv.eventId} isOrganizer={organizer} members={rdv.event?.memberCount ?? 1} currentRsvp={rdv.rsvp} />}
      {shared && rdv.eventId && rdv.rsvp !== "declined" && <div id="chat" className="scroll-mt-20"><EventChat rdv={rdv} canPost={event?.canPost ?? (rdvVisibility(rdv) !== "public" || organizer)} /></div>}
      <PeopleSection rdv={rdv} />
      <div className="mt-6 space-y-3">
        {!rdvNeedsConfirmation(rdv) && !rdvSlotsOpen(rdv) && <RdvStatusActions rdv={rdv} />}
        {rdv.status === "planifie" && !rdvSlotsOpen(rdv) && <Button full variant="secondary" onClick={addToCalendar}><CalendarPlus className="h-4 w-4" />{t("addToCalendar")}</Button>}
        <PartnerAdSlot placement={publicEvent ? "publicEvent" : "rdvDetail"} lat={rdv.event?.lat} lng={rdv.event?.lng} />
      </div>
      <PhotoSection rdvId={rdv.id} canAdd={!publicEvent || organizer} />
      <section className="mt-6">
        <SectionTitle>{t("myNotes")} <span className="ml-1 text-sm font-normal text-gray-500">{t("tagPersonal")}</span></SectionTitle>
        <button type="button" className="w-full rounded-2xl bg-gray-100 p-4 text-left text-sm dark:bg-gray-800" onClick={() => setNotesOpen(true)}>{rdv.notes || t("addNote")}</button>
        <p className="mt-1 text-xs text-gray-500">{t("notesOnlyYou")}</p>
      </section>
      {(organizer || rdv.rsvp !== "declined") && <Button full variant="danger" className="mt-7" onClick={() => setDeleteConfirm(true)}><Trash2 className="h-4 w-4" />{t(organizer ? "deleteRdv" : "removeFromAgenda")}</Button>}
    </Page>
    {shareSheet}
    <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={t("moreActions")}>
      <div className="space-y-2">
        {publicEvent && rdv.status !== "annule" && <Button full variant="secondary" onClick={() => void sharePublic()}><Share2 className="h-4 w-4" />{t("shareEvent")}</Button>}
        {!publicEvent && (organizer || rdv.event?.guestsCanInvite) && rdv.eventId && <Button full variant="secondary" onClick={() => { setMenuOpen(false); setShareOpen(true); }}><Link2 className="h-4 w-4" />{t("inviteWithLink")}</Button>}
        {event && !organizer && <><Button full variant="secondary" disabled={busy} onClick={() => void moderate(event.mutedEvent ? "unmute" : "mute")}>{t(event.mutedEvent ? "unmuteEvent" : "muteEvent")}</Button><Button full variant="secondary" disabled={busy} onClick={async () => { try { if (event.mutedOrganizer) await api.unmuteUser(event.organizerId); else await api.muteUser(event.organizerId); await refreshEventData(client); toast.success(t(event.mutedOrganizer ? "personUnmuted" : "personMuted", { name: event.organizerName })); } catch (error) { toast.error(errorMessage(error)); } }}>{t(event.mutedOrganizer ? "unmutePerson" : "mutePerson", { name: event.organizerName })}</Button><Button full variant="secondary" onClick={() => { setMenuOpen(false); setReportOpen(true); }}><Flag className="h-4 w-4" />{t("reportEvent")}</Button><Button full variant="danger" onClick={() => { setMenuOpen(false); setBlockConfirm(true); }}>{t("blockName", { name: event.organizerName })}</Button></>}
      </div>
    </Sheet>
    {event && <ReportSheet open={reportOpen} onClose={() => setReportOpen(false)} eventId={event.id} userId={event.organizerId} />}
    <ConfirmSheet open={blockConfirm} onClose={() => setBlockConfirm(false)} onConfirm={blockOrganizer} title={t("blockTitle", { name: event?.organizerName ?? "" })} message={blockMessage} confirmLabel={t("block")} danger />
    <Sheet open={leaveConfirm} onClose={() => setLeaveConfirm(false)} title={t("confirmAvailabilityTitle")}>
      <div className="space-y-3">
        <p className="text-sm text-gray-600 dark:text-gray-300">{t("unansweredAsMaybe", { n: (slotsQuery.data ?? []).filter((slot) => slot.myAnswer === null).length })}</p>
        {!organizer && <p className="text-sm text-gray-600 dark:text-gray-300">{t(availabilityOutcome === "accepted" ? "outcomeGoing" : availabilityOutcome === "declined" ? "outcomeDeclined" : "outcomeMaybe")}</p>}
        <Button full variant={availabilityOutcome === "declined" && !organizer ? "danger" : "primary"} loading={busy} onClick={() => void saveAndLeave()}>{t(availabilityOutcome === "declined" && !organizer ? "confirmAndDecline" : "confirmAvailability")}</Button>
        <Button full variant="secondary" disabled={busy} onClick={leaveWithoutSending}>{t("leaveWithoutSending")}</Button>
      </div>
    </Sheet>
    <ConfirmSheet open={deleteConfirm} onClose={() => setDeleteConfirm(false)} onConfirm={deleteRdv} title={t(organizer ? "deleteRdvTitle" : "leaveEventTitle")} message={t(!organizer ? "leaveEventMessage" : shared ? rdv.status === "planifie" ? "deleteRdvOrganizerPlanned" : "deleteRdvShared" : "deleteRdvPrivate")} confirmLabel={t(organizer ? "delete" : "remove")} danger />
    <Sheet open={notesOpen} onClose={() => setNotesOpen(false)} title={t("myNotes")}>
      <p className="mb-3 text-sm text-gray-500">{t("notesOnlyYou")}</p>
      <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={6} placeholder={t("notesRdvHint")} />
      <Button full className="mt-3" loading={busy} onClick={() => void saveNotes()}>{t("save")}</Button>
    </Sheet>
  </>;
}

function RdvSummaryCard({
  rdv,
  event,
  title,
  organizer,
  shared,
  publicEvent,
  location,
  linkUrl,
  profileUrl,
  showRelativeDay,
  onOpenLocation,
}: {
  rdv: NonNullable<ReturnType<typeof useRdv>["data"]>;
  event?: FeedEvent | null;
  title: string;
  organizer: boolean;
  shared: boolean;
  publicEvent: boolean;
  location: string | null;
  linkUrl: string | null;
  profileUrl: string | null;
  showRelativeDay: boolean;
  onOpenLocation(): void;
}) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium dark:bg-gray-800">
            {t(rdv.status === "planifie" ? "statusPlanned" : rdv.status === "valide" ? "statusDone" : "statusCancelled")}
          </span>
          {shared && (
            <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-950 dark:text-brand-200">
              {t(publicEvent ? "visPublic" : rdvVisibility(rdv) === "contacts" ? "visContacts" : "visPrivate")}
            </span>
          )}
        </div>
        {showRelativeDay && <span className="pt-1 text-sm text-gray-500">{relativeDayLabel(rdv.appointmentAt)}</span>}
      </div>
      {rdvSlotsOpen(rdv) ? (
        <div className="mt-4 flex items-center gap-2">
          <CalendarClock className="h-6 w-6 text-amber-600" />
          <h2 className="text-xl font-extrabold leading-tight">
            {organizer ? t("dateYouSet") : event ? t("dateConfirmedBy", { name: event.organizerName }) : t("dateToChoose")}
          </h2>
        </div>
      ) : (
        <>
          <h2 className="mt-4 text-2xl font-extrabold leading-tight">{capitalize(formatDateLong(rdv.appointmentAt))}</h2>
          <p className="mt-2 flex items-center gap-2 text-gray-700 dark:text-gray-200">
            <CalendarPlus className="h-5 w-5" />
            <span>{formatTime(rdv.appointmentAt)}</span>
          </p>
        </>
      )}
      {location && (
        <button type="button" className="mt-2 flex w-full items-center gap-2 text-left text-brand-700 dark:text-brand-300" onClick={onOpenLocation}>
          <MapPin className="h-5 w-5" />
          <span>{location}</span>
        </button>
      )}
      {rdv.event && rdv.event.lat !== null && rdv.event.lng !== null && (
        <div className="mt-3">
          <PlaceMap lat={rdv.event.lat} lng={rdv.event.lng} label={location ?? title} />
        </div>
      )}
      {rdv.event?.link && (
        linkUrl ? (
          <a className="mt-3 inline-flex items-center gap-2 break-all text-brand-700 dark:text-brand-300" href={linkUrl} target="_blank" rel="noopener noreferrer">
            <Link2 className="h-4 w-4" />
            {rdv.event.link}
            <ExternalLink className="h-4 w-4" />
          </a>
        ) : <p className="mt-3 break-all text-sm">{rdv.event.link}</p>
      )}
      {event && !organizer && (
        profileUrl ? (
          <Link className="mt-3 flex items-center gap-2" href={profileUrl}>
            <Avatar name={event.organizerName} userId={event.organizerId} size={28} />
            <span className="text-sm">{t("organizedBy", { name: event.organizerName })}</span>
          </Link>
        ) : (
          <div className="mt-3 flex items-center gap-2">
            <Avatar name={event.organizerName} userId={event.organizerId} size={28} />
            <span className="text-sm">{t("organizedBy", { name: event.organizerName })}</span>
          </div>
        )
      )}
      {rdv.event?.description && <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed">{rdv.event.description}</p>}
      {shared && rdvVisibility(rdv) === "private" && (
        <div className="mt-3"><InfoBox tone="brand">{t("sharedRdvInfo")}</InfoBox></div>
      )}
    </Card>
  );
}
