"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Check, Link2, MoreHorizontal, UserPlus, UserRoundMinus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar, Button, Card, ConfirmSheet, ErrorCard, Field, Input, RowList, SectionTitle, Sheet, useToast } from "@/components/ui";
import { api } from "@/lib/data/api";
import { refreshEventData, useContacts, useEventGuests, useFriends, useMutes, useParticipants, useRdvInvites } from "@/lib/data/queries";
import type { Contact, ContactLite, Participant, Rendezvous } from "@/lib/domain/models";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";
import { handle } from "@/lib/domain/text";
import { EventShareSheet } from "@/components/events/EventShare";
import { ReportSheet } from "@/components/events/Moderation";

export function PeopleSection({ rdv }: { rdv: Rendezvous }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const toast = useToast();
  const contacts = useContacts();
  const friends = useFriends();
  const invites = useRdvInvites(rdv.id);
  const membersQuery = useParticipants(rdv.eventId ?? "");
  const guestsQuery = useEventGuests(rdv.eventId ?? "");
  const mutesQuery = useMutes();
  const [adding, setAdding] = useState(false);
  const [share, setShare] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [remove, setRemove] = useState<Participant | null>(null);
  const [actionsFor, setActionsFor] = useState<Participant | null>(null);
  const [reportPerson, setReportPerson] = useState<Participant | null>(null);
  const [blockPerson, setBlockPerson] = useState<Participant | null>(null);
  const members = membersQuery.data ?? [];
  const memberIds = new Set(members.map((member) => member.userId));
  const publicEvent = rdv.event?.visibility === "public";
  const canInvite = rdv.status !== "annule" && (rdv.event?.organizerId === rdv.userId || (!publicEvent && (rdv.event?.guestsCanInvite ?? true)));
  const contactByUser = new Map((contacts.data ?? []).filter((item) => item.linkedUserId).map((item) => [item.linkedUserId!, item]));
  const available = useMemo(() => (contacts.data ?? [])
    .filter((contact) => !rdv.contacts.some((selectedContact) => selectedContact.id === contact.id))
    .filter((contact) => !contact.linkedUserId || !memberIds.has(contact.linkedUserId))
    .filter((contact) => contact.name.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name)), [contacts.data, rdv.contacts, search, members]);

  const run = async (action: () => Promise<unknown>, success?: string) => {
    setBusy(true);
    try {
      await action();
      await refreshEventData(queryClient);
      if (success) toast.success(success);
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  };
  const addPeople = async () => {
    const chosen = (contacts.data ?? []).filter((item) => selected.includes(item.id));
    const success = chosen.length === 1 ? t("peopleAdded", { n: 1 }) : t("peopleAdded", { n: chosen.length });
    let invitationError: unknown;
    const ok = await run(async () => {
      await api.addContactsToRdv(rdv.id, selected);
      for (const contact of chosen.filter((item) => item.linkedUserId)) {
        try {
          await api.sendRdvInvite(rdv.id, contact.linkedUserId!);
        } catch (error) {
          invitationError ??= error;
        }
      }
    }, success);
    if (ok) {
      if (invitationError) toast.error(errorMessage(invitationError));
      setAdding(false);
      setSelected([]);
    }
  };

  const inviteFriend = (contact: ContactLite) => run(
    () => api.sendRdvInvite(rdv.id, contact.linkedUserId!),
    t("invitationSentTo", { name: contact.name }),
  );
  const mutePerson = async (person: Participant) => {
    const muted = mutesQuery.data?.some((entry) => entry.targetUser === person.userId) ?? false;
    if (await run(() => muted ? api.unmuteUser(person.userId) : api.muteUser(person.userId), t(muted ? "personUnmuted" : "personMuted", { name: person.name }))) setActionsFor(null);
  };
  const blockPersonNow = async () => {
    if (!blockPerson) return;
    const person = blockPerson;
    const contact = contacts.data?.find((item) => item.linkedUserId === person.userId);
    if (await run(async () => { if (contact) await api.deleteContact(contact); await api.blockUser(person.userId); }, t(contact ? "blockedAndDeleted" : "blocked", { name: person.name }))) setBlockPerson(null);
  };
  const removeMember = async () => {
    if (!remove || !rdv.eventId) return;
    if (await run(() => api.removeEventMember(rdv.eventId!, remove.userId), t("removedFromEventToast", { name: remove.name }))) setRemove(null);
  };
  const friendsNotIn = rdv.contacts.filter((contact) => contact.linkedUserId && !memberIds.has(contact.linkedUserId));
  const localGuests = [
    ...rdv.contacts.filter((contact) => !contact.linkedUserId).map((contact) => ({ name: contact.name, addedByName: "", isMine: true })),
    ...(guestsQuery.data ?? []).filter((guest) => !guest.isMine),
  ];

  return (
    <section className="mt-6">
      <SectionTitle>{t("participants")}{members.length ? ` · ${members.length + friendsNotIn.length + localGuests.length}` : ""}</SectionTitle>
      {membersQuery.isLoading ? <p className="py-3 text-sm text-gray-500">{t("loading")}</p> : membersQuery.error ? <ErrorCard error={membersQuery.error} onRetry={() => void membersQuery.refetch()} /> : (
        <Card className="p-0">
          <RowList>
            {members.slice(0, 50).map((person) => {
              const isMe = person.userId === rdv.userId;
              const contact = contactByUser.get(person.userId);
              const friend = (friends.data ?? []).find((item) => item.userId === person.userId);
              const requestLabel = friend && !friend.accepted
                ? t(friend.incoming ? "requestReceivedShort" : "friendRequestSentShort")
                : null;
              const joinedVia = person.viaLink
                ? person.linkSharedBy ? t("joinedViaLinkOf", { name: person.linkSharedBy }) : t("joinedViaLink")
                : null;
              return (
                <div key={person.userId} className="flex items-center gap-2 px-3 py-2.5">
                  <Avatar name={contact?.name ?? person.name} path={contact?.photoPath} userId={person.userId} size={40} />
                  <button type="button" className="min-w-0 flex-1 text-left" onClick={() => contact ? router.push(`/contacts/${contact.id}`) : person.username && router.push(`/u/${person.username}`)}>
                    <span className="block truncate text-sm font-semibold">{isMe ? t("you") : contact?.name ?? person.name}</span>
                    <span className="block truncate text-xs text-gray-500">{[person.role === "pending" ? t("rsvpPending") : person.username ? handle(person.username) : null, joinedVia, requestLabel].filter(Boolean).join(" · ")}</span>
                  </button>
                  {person.role === "organizer" ? <span className="text-xs font-semibold text-brand-700">{t("organizer")}</span> : person.role === "pending" ? <span className="text-xs text-amber-700">{t("rsvpPending")}</span> : <span className="text-xs text-emerald-700">{t("rsvpAccepted")}</span>}
                  {person.isFriend && <span aria-label={t("alreadyFriends")} title={t("alreadyFriends")}><Check className="h-4 w-4 text-emerald-600" /></span>}
                  {!isMe && !person.isFriend && person.username && friend?.accepted !== true && <Button size="sm" variant="ghost" aria-label={t("addAsFriend")} onClick={() => void run(() => friend?.incoming ? api.respondFriendRequest(friend.friendshipId, true) : api.sendFriendRequest(person.username!), t(friend?.incoming ? "nowFriendsWith" : "requestSentTo", { name: person.name }))}><UserPlus className="h-4 w-4" /></Button>}
                  {!isMe && <Button size="sm" variant="ghost" aria-label={t("moreActions")} onClick={() => setActionsFor(person)}><MoreHorizontal className="h-4 w-4" /></Button>}
                  {rdv.event?.organizerId === rdv.userId && !isMe && person.role !== "organizer" && <Button size="sm" variant="ghost" aria-label={t("removeFromEvent")} onClick={() => setRemove(person)}><UserRoundMinus className="h-4 w-4" /></Button>}
                </div>
              );
            })}
            {members.length > 50 && <p className="px-4 py-3 text-center text-xs text-gray-500">{t("andNMore", { n: members.length - 50 })}</p>}
            {friendsNotIn.map((contact) => {
              const invitation = invites.data?.find((item) => item.toUser === contact.linkedUserId);
              const state = invitation?.status === "declined" ? t("declinedInvitation") : invitation?.status === "accepted" ? t("leftEvent") : invitation?.status === "pending" ? t("invitationPending") : t("friendNotInvited");
              const action = invitation?.status === "pending" ? t("cancel") : invitation?.status === "accepted" ? t("reinvite") : invitation?.status === "declined" ? t("resend") : t("inviteFriend");
              return <div key={contact.id} className="flex items-center gap-2 px-3 py-2.5"><Avatar name={contact.name} path={contact.photoPath} userId={contact.linkedUserId} size={40} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{contact.name}</p><p className="text-xs text-gray-500">{state}</p></div>{canInvite && <Button size="sm" variant="secondary" disabled={busy} onClick={() => void run(() => invitation?.status === "pending" ? api.cancelRdvInvite(invitation.id) : api.sendRdvInvite(rdv.id, contact.linkedUserId!), invitation?.status === "pending" ? t("invitationCancelled") : t("invitationSentTo", { name: contact.name }))}>{action}</Button>}</div>;
            })}
            {localGuests.map((guest, index) => <div key={`${guest.name}-${index}`} className="flex items-center gap-3 px-4 py-3"><Avatar name={guest.name} size={38} /><div><p className="text-sm font-semibold">{guest.name}</p><p className="text-xs text-gray-500">{guest.addedByName ? t("notOnSeeuAddedBy", { name: guest.addedByName }) : t("notOnSeeu")}</p></div></div>)}
            {members.length === 0 && friendsNotIn.length === 0 && localGuests.length === 0 && <p className="px-4 py-5 text-sm text-gray-500">{t("noParticipants")}</p>}
          </RowList>
        </Card>
      )}
      {canInvite && <div className="mt-3 flex flex-wrap gap-2">
        <Button className="flex-1" size="sm" variant="secondary" onClick={() => setAdding(true)}><UserPlus className="h-4 w-4" />{t("addPeople")}</Button>
        {rdv.eventId && !publicEvent && <Button className="flex-1" size="sm" variant="secondary" onClick={() => setShare(true)}><Link2 className="h-4 w-4" />{t("inviteLinkShort")}</Button>}
      </div>}
      {friendsNotIn.length + localGuests.length > 0 && <p className="mt-2 text-xs leading-relaxed text-gray-500">{t("peopleLegend")}</p>}
      {guestsQuery.error && <div className="mt-2"><ErrorCard error={guestsQuery.error} onRetry={() => void guestsQuery.refetch()} /></div>}
      {invites.error && <div className="mt-2"><ErrorCard error={invites.error} onRetry={() => void invites.refetch()} /></div>}

      <Sheet open={adding} onClose={() => setAdding(false)} title={t("addPeople")}>
        <div className="space-y-3">
          <p className="text-sm text-gray-500">{t("addPeopleSub")}</p>
          <Field><Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("searchContact")} /></Field>
          <div className="max-h-[45dvh] divide-y divide-gray-100 overflow-y-auto dark:divide-gray-800">
            {available.map((contact) => <label key={contact.id} className="flex min-h-14 items-center gap-3"><Avatar name={contact.name} path={contact.photoPath} size={36} /><span className="flex-1 text-sm font-medium">{contact.name}</span><input type="checkbox" checked={selected.includes(contact.id)} onChange={(event) => setSelected((value) => event.target.checked ? [...value, contact.id] : value.filter((id) => id !== contact.id))} /></label>)}
            {available.length === 0 && <p className="py-6 text-center text-sm text-gray-500">{contacts.data?.length ? t("allAlreadyInList") : t("noMatchingContact")}</p>}
          </div>
          <Button full loading={busy} disabled={!selected.length} onClick={() => void addPeople()}><Check className="h-4 w-4" />{t("addNPeople", { n: selected.length })}</Button>
          <p className="text-xs leading-relaxed text-gray-500">{t("addPeopleHelp")}</p>
        </div>
      </Sheet>
      {rdv.eventId && <EventShareSheet eventId={rdv.eventId} title={rdv.title ?? t("rdvGeneric")} isOrganizer={rdv.event?.organizerId === rdv.userId} open={share} onClose={() => setShare(false)} />}
      <Sheet open={actionsFor !== null} onClose={() => setActionsFor(null)} title={actionsFor?.name ?? t("participants")}>
        {actionsFor && <div className="space-y-2">
          {actionsFor.username && <Button full variant="secondary" onClick={() => { router.push(`/u/${actionsFor.username}`); setActionsFor(null); }}><UserPlus className="h-4 w-4" />{t("seeProfile")}</Button>}
          <Button full variant="secondary" onClick={() => { setReportPerson(actionsFor); setActionsFor(null); }}><MoreHorizontal className="h-4 w-4" />{t("reportPerson", { name: actionsFor.name })}</Button>
          <Button full variant="secondary" onClick={() => void mutePerson(actionsFor)}>{t(mutesQuery.data?.some((entry) => entry.targetUser === actionsFor.userId) ? "unmutePerson" : "mutePerson", { name: actionsFor.name })}</Button>
          <Button full variant="danger" onClick={() => { setBlockPerson(actionsFor); setActionsFor(null); }}>{t("blockName", { name: actionsFor.name })}</Button>
        </div>}
      </Sheet>
      {reportPerson && <ReportSheet open onClose={() => setReportPerson(null)} userId={reportPerson.userId} />}
      <ConfirmSheet open={blockPerson !== null} onClose={() => setBlockPerson(null)} onConfirm={blockPersonNow} title={t("blockTitle", { name: blockPerson?.name ?? "" })} message={[t("blockMessage"), ...(contacts.data?.find((item) => item.linkedUserId === blockPerson?.userId) ? [t("blockContactDeleted", { name: contacts.data.find((item) => item.linkedUserId === blockPerson?.userId)!.name })] : [])].join("\n\n")} confirmLabel={t("block")} danger />
      <ConfirmSheet open={remove !== null} onClose={() => setRemove(null)} onConfirm={removeMember} title={t("removeFromEventTitle", { name: remove?.name ?? "" })} message={t("removeFromEventMessage")} confirmLabel={t("remove")} danger />
    </section>
  );
}
