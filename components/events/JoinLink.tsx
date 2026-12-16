"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { CalendarClock, CalendarDays, ExternalLink, Link2, MapPin, Users, X } from "lucide-react";
import { PlaceMap } from "@/components/maps";
import { Avatar, Button, Card, ErrorCard, InfoBox, ListSkeleton, Page, TopBar, useToast } from "@/components/ui";
import { api } from "@/lib/data/api";
import { refreshEventData } from "@/lib/data/queries";
import { linkedEventDisplayTitle, linkedEventJoined, type LinkedEvent, type Rsvp } from "@/lib/domain/models";
import { formatDayTime } from "@/lib/domain/dates";
import { handle } from "@/lib/domain/text";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";

export function JoinLink({ token }: { token: string }) {
  const router = useRouter();
  const client = useQueryClient();
  const toast = useToast();
  const query = useQuery({ queryKey: ["seeu", "event-link", token], queryFn: () => api.eventByLink(token) });
  const event = query.data;
  const [busy, setBusy] = useState<Rsvp | null>(null);
  const [welcome, setWelcome] = useState(false);
  useEffect(() => {
    try {
      setWelcome(localStorage.getItem("seeu.invite-welcome-dismissed") !== "1");
    } catch {
      setWelcome(false);
    }
  }, []);
  useEffect(() => {
    if (event && linkedEventJoined(event) && event.myRdvId) router.replace(`/rdv/${event.myRdvId}`);
  }, [event, router]);
  const join = async (answer: Rsvp) => {
    setBusy(answer);
    try {
      const rdvId = await api.joinByLink(token, answer);
      await refreshEventData(client);
      router.replace(`/rdv/${rdvId}`);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally { setBusy(null); }
  };
  if (query.isLoading) return <><TopBar title={t("rdvGeneric")} back /><Page><ListSkeleton rows={5} /></Page></>;
  if (query.error) return <><TopBar title={t("rdvGeneric")} back /><Page><ErrorCard error={query.error} onRetry={() => void query.refetch()} /></Page></>;
  if (!event) return <>
    <TopBar title={t("linkInvalidTitle")} back />
    <Page>
      <InfoBox tone="red">{t("linkInvalidTitle")}</InfoBox>
      <Button full className="mt-4" onClick={() => router.replace("/")}>{t("backToHome")}</Button>
    </Page>
  </>;

  return <>
    <TopBar title={linkedEventDisplayTitle(event)} back />
    <Page>
      {welcome && !event.isMine && (
        <InfoBox tone="brand">
          <div className="flex items-start gap-2">
            <p className="flex-1 text-sm leading-relaxed">{t("tutoJoinWelcome")}</p>
            <button
              type="button"
              aria-label={t("close")}
              onClick={() => {
                setWelcome(false);
                try {
                  localStorage.setItem("seeu.invite-welcome-dismissed", "1");
                } catch {
                  setWelcome(false);
                }
              }}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </InfoBox>
      )}
      <InfoBox><div className="flex items-start gap-2"><Link2 className="h-4 w-4 shrink-0" /><span>{t("invitedByLinkOf", { name: event.sharedByName ?? event.organizerName })}</span></div></InfoBox>
      <Card className="mt-3">
        <div className="flex flex-wrap gap-2"><span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-950 dark:text-brand-200">{t(event.visibility === "public" ? "visPublic" : event.visibility === "contacts" ? "visContacts" : "visPrivate")}</span>{event.status === "annule" && <span className="rounded-full bg-red-100 px-3 py-1 text-xs text-red-700">{t("statusCancelled")}</span>}</div>
        <h2 className="mt-4 text-2xl font-extrabold leading-tight">{linkedEventDisplayTitle(event)}</h2>
        <p className="mt-3 flex items-center gap-2">{event.slotsOpen ? <CalendarClock className="h-5 w-5" /> : <CalendarDays className="h-5 w-5" />}{event.slotsOpen ? t("dateConfirmedBy", { name: event.organizerName }) : formatDayTime(event.startsAt)}</p>
        {event.location && <p className="mt-2 flex items-center gap-2"><MapPin className="h-5 w-5" />{event.location}</p>}
        {event.lat !== null && event.lng !== null && <div className="mt-3"><PlaceMap lat={event.lat} lng={event.lng} label={event.location ?? linkedEventDisplayTitle(event)} /></div>}
        {event.link && <SafeLink link={event.link} />}
        <div className="mt-4 flex items-center gap-2"><Avatar name={event.organizerName} userId={event.organizerId} size={36} /><span className="min-w-0 flex-1 text-sm font-semibold">{t("organizedBy", { name: event.organizerName })}{event.organizerUsername && <span className="block text-xs font-normal text-gray-500">{handle(event.organizerUsername)}</span>}</span><span className="flex items-center gap-1 text-sm text-gray-500"><Users className="h-4 w-4" />{t("nGoing", { n: event.going })}</span></div>
        {event.description && <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed">{event.description}</p>}
      </Card>
      <div className="mt-4">
        {event.removed ? <InfoBox tone="red">{t("removedFromEventInfo")}</InfoBox>
          : event.status === "annule" ? <InfoBox tone="red">{t("eventCancelledInfo")}</InfoBox>
            : event.isMine ? <InfoBox>{t("yourOwnEvent")}</InfoBox>
              : <>
                <h3 className="mb-2 font-semibold">{t(event.slotsOpen ? "joinToVote" : "areYouComing")}</h3>
                {event.slotsOpen ? <Button full size="lg" loading={busy !== null} onClick={() => void join("pending")}>{t("giveAvailability")}</Button> : <div className="space-y-2"><Button full size="lg" loading={busy === "accepted"} disabled={busy !== null} onClick={() => void join("accepted")}>{t("imGoing")}</Button><Button full variant="secondary" loading={busy === "pending"} disabled={busy !== null} onClick={() => void join("pending")}>{t("rsvpPending")}</Button></div>}
                <p className="mt-2 text-xs text-gray-500">{t("joinByLinkHint", { name: event.organizerName })}</p>
              </>}
      </div>
    </Page>
  </>;
}

function SafeLink({ link }: { link: string }) {
  let url: URL | null = null;
  try {
    const parsed = new URL(link);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") url = parsed;
  } catch { url = null; }
  return url ? <a className="mt-3 inline-flex items-center gap-2 break-all text-brand-700 dark:text-brand-300" href={url.href} target="_blank" rel="noopener noreferrer">{url.host}<ExternalLink className="h-4 w-4 shrink-0" /></a> : <p className="mt-3 break-all text-sm">{link}</p>;
}
