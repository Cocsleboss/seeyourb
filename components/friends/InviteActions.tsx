"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Copy, Hand, Link2, Link2Off, Search, User, UserMinus, UserPlus } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { ErrorCard } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import {
  dataKeys,
  useContacts,
  useFriends,
  useLinkFriendToContact,
  useProfile,
  useRemoveFriend,
  useSendFriendRequest,
  useUnlinkFriend,
} from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { appDownloadUrl } from "@/lib/config";
import { profileLink } from "@/lib/links";
import { errorMessage } from "@/lib/errors";
import type { Friend, UserSearchResult } from "@/lib/domain/models";
import { matchesQuery, normalizeText, normalizeUsername, handle } from "@/lib/domain/text";
import { t } from "@/lib/i18n";
import { storeContactPrefill } from "@/components/contacts/prefill";

export function AddFriendSheet({ open, initialQuery, onClose }: { open: boolean; initialQuery?: string; onClose(): void }) {
  const [query, setQuery] = useState(initialQuery ?? "");
  const [acceptedFriend, setAcceptedFriend] = useState<Friend | null>(null);
  const friends = useFriends();
  const contacts = useContacts();
  const profile = useProfile();
  const send = useSendFriendRequest();
  const toast = useToast();
  const queryClient = useQueryClient();
  const normalized = normalizeUsername(query);
  const [debounced, setDebounced] = useState(normalized);
  useEffect(() => {
    if (open) setQuery(initialQuery ?? "");
  }, [initialQuery, open]);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(normalized), 350);
    return () => window.clearTimeout(timer);
  }, [normalized]);
  const search = useQuery({
    queryKey: ["contacts", "invite-search", debounced],
    queryFn: () => api.searchUsers(debounced),
    enabled: open && debounced.length >= 2,
    staleTime: 30_000,
  });
  useEffect(() => {
    if (search.isError && debounced === normalized) toast.error(t("searchFailed"));
  }, [debounced, normalized, search.error, search.isError, toast]);
  const displayedResults = debounced === normalized ? search.data ?? null : null;
  const add = async (person: UserSearchResult) => {
    try {
      const result = await send.mutateAsync({ username: person.username });
      const who = result.displayName ?? person.displayName;
      if (result.status === "sent") toast.success(t("requestSentTo", { name: who }));
      else if (result.status === "accepted") {
        toast.success(t("alreadyInvitedYou", { name: who }));
        await queryClient.invalidateQueries({ queryKey: dataKeys.friends() });
        const friendId = result.userId ?? person.userId;
        const found = queryClient.getQueryData<Friend[]>(dataKeys.friends())?.find((friend) => friend.userId === friendId && friend.accepted);
        const accepted = found ?? {
          friendshipId: result.friendshipId ?? "",
          userId: friendId,
          username: person.username,
          displayName: who,
          accepted: true,
          incoming: false,
          contactId: null,
        };
        if (!(contacts.data ?? []).some((contact) => contact.linkedUserId === accepted.userId)) setAcceptedFriend(accepted);
      } else if (result.status === "already_sent") toast.info(t("requestAlreadySent"));
      else if (result.status === "already_friends") toast.info(t("alreadyFriend", { name: who }));
      else toast.error(t("accountGone"));
      if (result.status === "sent" || result.status === "already_sent" || result.status === "already_friends") setQuery("");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const closeAll = () => {
    setAcceptedFriend(null);
    onClose();
  };

  return (
    <>
      <Sheet open={open && !acceptedFriend} onClose={onClose} title={t("addSeeuFriendLong")}>
        <div className="space-y-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">{t("addFriendSub")}</p>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg font-semibold text-gray-500">@</span>
            <Input
              autoFocus={!initialQuery}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("usernamePlaceholder")}
              className="pl-9"
            />
          </div>
          {(search.isFetching || normalized.length >= 2 && debounced !== normalized) && <p className="text-sm text-gray-500">{t("loading")}</p>}
          {search.isError && debounced === normalized && <ErrorCard error={search.error} />}
          {displayedResults?.length === 0 && (
            <div className="space-y-3">
              <p className="text-sm text-gray-600 dark:text-gray-300">{t("noAccountStartsWith", { handle: `@${normalized}` })}</p>
              <Button variant="secondary" onClick={() => void shareAppLink(toast)}><Copy className="h-4 w-4" />{t("sendAppLink")}</Button>
            </div>
          )}
          {displayedResults?.map((person) => (
            <div key={person.userId} className="flex items-center gap-3">
              <Avatar name={person.displayName} userId={person.userId} size={42} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{person.displayName}</span>
                <span className="block truncate text-xs text-gray-500">{handle(person.username)}</span>
              </span>
                  {person.relation === "sent" ? <span className="text-xs text-gray-500">{t("requestSent")}</span>
                    : person.relation === "friends" ? <span className="text-xs text-gray-500">{t("alreadyInFriends")}</span>
                    : <Button size="sm" loading={send.isPending} disabled={send.isPending} onClick={() => void add(person)}>
                        <UserPlus className="h-4 w-4" />
                        {person.relation === "received" ? t("rsvpAccept") : t("add")}
                      </Button>}
            </div>
          ))}
          {profile.data?.username && (
            <div className="flex items-center gap-3 rounded-2xl bg-gray-100 p-3 dark:bg-gray-800">
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-gray-500">{t("yourUsername")}</span>
                <span className="block truncate font-bold">@{profile.data.username}</span>
              </span>
              <Button size="sm" variant="secondary" onClick={() => void shareProfile(profile.data!.username!, toast)}>{t("shareMyProfile")}</Button>
            </div>
          )}
          {friends.isError && <ErrorCard error={friends.error} />}
          {profile.isError && <ErrorCard error={profile.error} />}
        </div>
      </Sheet>
      {acceptedFriend && (
        <LinkFriendToContactSheet friend={acceptedFriend} open onClose={closeAll} />
      )}
    </>
  );
}

export function FriendSheet({ friend, open, onClose }: { friend: Friend; open: boolean; onClose(): void }) {
  const router = useRouter();
  const contacts = useContacts();
  const toast = useToast();
  const unlink = useUnlinkFriend();
  const remove = useRemoveFriend();
  const wave = useMutation({ mutationFn: (id: string) => api.sendWave(id) });
  const [removeOpen, setRemoveOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const contact = contacts.data?.find((item) => item.linkedUserId === friend.userId);

  const doWave = async () => {
    try {
      await wave.mutateAsync(friend.userId);
      toast.success(t("wantToMeetSent", { name: friend.displayName }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const doUnlink = async () => {
    try {
      await unlink.mutateAsync(friend.userId);
      toast.success(t("contactUnlinked"));
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const doRemove = async () => {
    await remove.mutateAsync(friend.friendshipId);
    toast.success(t("friendRemoved"));
    setRemoveOpen(false);
    onClose();
  };

  return (
    <>
      <Sheet open={open} onClose={onClose} title={friend.displayName}>
        <div className="space-y-2">
          <p className="pb-2 text-sm text-gray-500">{handle(friend.username)}</p>
          <Button size="lg" full loading={wave.isPending} onClick={doWave}><Hand className="h-5 w-5" />{t("wantToMeet")}</Button>
          {contact ? (
            <>
              <Button variant="secondary" full onClick={() => router.push(`/rdv/new?contact=${contact.id}`)}>
                <CalendarPlus className="h-5 w-5" />{t("proposeRdv")}
              </Button>
              <Button variant="secondary" full onClick={() => router.push(`/contacts/${contact.id}`)}>
                <User className="h-5 w-5" />{t("seeContactName", { name: contact.name })}
              </Button>
              <Button variant="secondary" full onClick={() => setLinkOpen(true)}><Link2 className="h-5 w-5" />{t("linkToOtherContact")}</Button>
              <Button variant="secondary" full loading={unlink.isPending} onClick={doUnlink}><Link2Off className="h-5 w-5" />{t("unlinkContact")}</Button>
            </>
          ) : (
            <Button variant="secondary" full onClick={() => setLinkOpen(true)}>
              <Link2 className="h-5 w-5" />
              {t("linkToContact")}
            </Button>
          )}
          {friend.username && <Button variant="ghost" full onClick={() => router.push(`/u/${friend.username}`)}>{t("seeSeeuProfile")}</Button>}
          <Button variant="danger" full onClick={() => setRemoveOpen(true)}><UserMinus className="h-5 w-5" />{t("removeFromFriends")}</Button>
        </div>
      </Sheet>
      <ConfirmSheet
        open={removeOpen}
        onClose={() => setRemoveOpen(false)}
        title={t("removeFriendTitle", { name: friend.displayName })}
        message={t("removeFriendMessage")}
        confirmLabel={t("remove")}
        danger
        onConfirm={doRemove}
      />
      {linkOpen && <LinkFriendToContactSheet friend={friend} open onClose={() => setLinkOpen(false)} />}
    </>
  );
}

function LinkFriendToContactSheet({ friend, open, onClose }: { friend: Friend; open: boolean; onClose(): void }) {
  const contacts = useContacts();
  const link = useLinkFriendToContact();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const matches = useMemo(() => (contacts.data ?? [])
    .filter((contact) => (!contact.linkedUserId || contact.linkedUserId === friend.userId) && matchesQuery(contact.name, query))
    .sort((a, b) =>
      Number(suggested(b.name, friend.displayName)) - Number(suggested(a.name, friend.displayName))
      || a.name.localeCompare(b.name),
    ), [contacts.data, friend.displayName, friend.userId, query]);
  const router = useRouter();
  const choose = async (contactId: string, name: string) => {
    try {
      await link.mutateAsync({ friendUserId: friend.userId, contactId });
      toast.success(t("linkedFriendToContact", { friend: friend.displayName, contact: name }));
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const content = (
    <div className="space-y-3">
      <p className="text-sm text-gray-500 dark:text-gray-400">{t("linkFriendSub")}</p>
      <Button variant="secondary" full onClick={() => {
        storeContactPrefill({ name: friend.displayName, linkedUserId: friend.userId, linkedUsername: friend.username ?? undefined });
        router.push("/contacts/new");
        onClose();
      }}><UserPlus className="h-4 w-4" />{t("createNewContact")}</Button>
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("searchMyContacts")}
          className="pl-9"
        />
      </div>
      {contacts.isError && <ErrorCard error={contacts.error} />}
      {matches.map((contact) => (
        <button
          key={contact.id}
          type="button"
          disabled={link.isPending}
          onClick={() => void choose(contact.id, contact.name)}
          className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-gray-50 disabled:opacity-50 dark:hover:bg-gray-800"
        >
          <Avatar name={contact.name} path={contact.photoPath} size={40} />
          <span className="min-w-0 flex-1 truncate text-sm font-medium">{contact.name}</span>
          {contact.linkedUserId === friend.userId ? (
            <span className="text-xs text-gray-500">{t("alreadyLinked")}</span>
          ) : suggested(contact.name, friend.displayName) ? (
            <span className="text-xs font-medium text-brand-700">{t("suggested")}</span>
          ) : (
            <Link2 className="h-4 w-4 text-brand-600" />
          )}
        </button>
      ))}
      {!matches.length && !contacts.isLoading && <p className="py-4 text-center text-sm text-gray-500">{t("noMatchingContact")}</p>}
    </div>
  );
  return <Sheet open={open} onClose={onClose} title={t("linkFriendTitle", { name: friend.displayName })}>{content}</Sheet>;
}

function suggested(contactName: string, friendName: string): boolean {
  const contactFirst = normalizeText(contactName.split(/\s+/)[0] ?? "");
  const friendFirst = normalizeText(friendName.split(/\s+/)[0] ?? "");
  return contactFirst.length > 0 && contactFirst === friendFirst;
}

async function shareAppLink(toast: ReturnType<typeof useToast>) {
  const text = t("shareAppText", { url: appDownloadUrl });
  try {
    if (navigator.share) await navigator.share({ text });
    else {
      await navigator.clipboard.writeText(text);
      toast.success(t("copied"));
    }
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return;
    toast.error(errorMessage(error));
  }
}

async function shareProfile(username: string, toast: ReturnType<typeof useToast>) {
  const text = t("shareProfileText", { username: `@${username}`, link: profileLink(username) });
  try {
    if (navigator.share) {
      await navigator.share({ text });
      return;
    }
    await navigator.clipboard.writeText(text);
    toast.success(t("copyMyUsername", { username: `@${username}` }));
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") return;
    toast.error(errorMessage(error));
  }
}
