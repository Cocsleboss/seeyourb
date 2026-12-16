"use client";

import Link from "next/link";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { MapPinHouse, UserPlus } from "lucide-react";
import { Avatar, Button, Card, ErrorCard, InfoBox, useToast } from "@/components/ui";
import { api } from "@/lib/data/api";
import { refreshEventData, usePeopleNear, useProfile } from "@/lib/data/queries";
import { rdvIsOrganizer, type NearbyPerson, type Rendezvous } from "@/lib/domain/models";
import { errorMessage } from "@/lib/errors";
import { profileHasHome } from "@/lib/domain/people";
import { t } from "@/lib/i18n";

export function TravelHint({ rdv }: { rdv: Rendezvous }) {
  const profile = useProfile();
  const event = rdv.event;
  const near = usePeopleNear(event?.lat ?? Number.NaN, event?.lng ?? Number.NaN, rdv.eventId ?? undefined);
  const client = useQueryClient();
  const toast = useToast();
  const [busy, setBusy] = useState<string | null>(null);
  if (!event || event.lat === null || event.lng === null || !profile.data || !profileHasHome(profile.data) || rdv.status !== "planifie" || rdv.rsvp === "declined") return null;
  if (near.isError) return <ErrorCard error={near.error} onRetry={() => void near.refetch()} />;
  if (!near.data?.length) return null;
  const canInvite = rdvIsOrganizer(rdv) || (event.visibility !== "public" && event.guestsCanInvite);
  const invite = async (person: NearbyPerson) => {
    const key = person.contactId ?? person.userId;
    setBusy(key ?? person.name);
    try {
      if (person.contactId) await api.addContactsToRdv(rdv.id, [person.contactId]);
      if (person.isFriend && person.userId) await api.sendRdvInvite(rdv.id, person.userId);
      await refreshEventData(client);
      toast.success(person.isFriend ? t("invitationSentTo", { name: person.name }) : t("peopleAdded", { n: 1 }));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally { setBusy(null); }
  };
  return <Card className="mt-4 border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40">
    <div className="flex items-start gap-2"><MapPinHouse className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-300" /><div className="min-w-0 flex-1"><h3 className="font-bold">{t("travelCardTitle")}</h3><p className="text-sm">{t("travelCardSub")}</p></div></div>
    <div className="mt-2 divide-y divide-emerald-200 dark:divide-emerald-900">
      {near.data.map((person) => <div key={person.userId ?? person.contactId ?? person.name} className="flex items-center gap-2 py-2">
        {person.contactId || person.username ? <Link href={person.contactId ? `/contacts/${person.contactId}` : `/u/${person.username}`} className="flex min-w-0 flex-1 items-center gap-2">
          <Avatar name={person.name} userId={person.userId} size={36} />
          <span className="min-w-0"><span className="block truncate text-sm font-semibold">{person.name}</span><span className="block text-xs text-gray-600 dark:text-gray-300">{t("travelRow", { city: person.city ?? "—", km: String(person.km) })}</span></span>
        </Link> : <div className="flex min-w-0 flex-1 items-center gap-2"><Avatar name={person.name} size={36} /><span className="min-w-0"><span className="block truncate text-sm font-semibold">{person.name}</span><span className="block text-xs text-gray-600 dark:text-gray-300">{t("travelRow", { city: person.city ?? "—", km: String(person.km) })}</span></span></div>}
        {canInvite && (person.contactId || person.isFriend) && <Button size="sm" variant="secondary" loading={busy === (person.contactId ?? person.userId ?? person.name)} onClick={() => void invite(person)}><UserPlus className="h-4 w-4" />{t(person.isFriend ? "inviteFriend" : "add")}</Button>}
      </div>)}
    </div>
  </Card>;
}

export function TravelFormHint({ lat, lng, eventId }: { lat: number; lng: number; eventId?: string }) {
  const profile = useProfile();
  const near = usePeopleNear(lat, lng, eventId);
  if (!profile.data) return null;
  if (!profileHasHome(profile.data)) return <p className="mt-2 text-xs text-gray-500">{t("travelSetCity")}</p>;
  const first = near.data?.[0];
  if (near.isError) return <ErrorCard error={near.error} onRetry={() => void near.refetch()} />;
  if (!first) return null;
  return <InfoBox tone="green"><span className="inline-flex items-start gap-2"><MapPinHouse className="h-4 w-4 shrink-0" />{near.data && near.data.length > 1 ? t("travelFormHintMany", { name: first.name, n: near.data.length - 1 }) : t("travelFormHint", { name: first.name, city: first.city ?? "…" })}</span></InfoBox>;
}
