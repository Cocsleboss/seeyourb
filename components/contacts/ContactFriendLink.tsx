"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link2, Search } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { ErrorCard } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { useContacts, useFriends, useLinkFriendToContact, useSendFriendRequest } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { errorMessage } from "@/lib/errors";
import type { Contact, Friend } from "@/lib/domain/models";
import { compareNames, handle, matchesQuery, normalizeText, normalizeUsername } from "@/lib/domain/text";
import { t } from "@/lib/i18n";

export function ContactFriendLink({ contact }: { contact: Contact }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="ghost" full onClick={() => setOpen(true)}>
        <Link2 className="h-5 w-5" />
        {t("linkToFriend")}
      </Button>
      <LinkContactToFriendSheet contact={contact} open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function LinkContactToFriendSheet({ contact, open, onClose }: { contact: Contact; open: boolean; onClose(): void }) {
  const contacts = useContacts();
  const friendsQuery = useFriends();
  const link = useLinkFriendToContact();
  const send = useSendFriendRequest();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [username, setUsername] = useState("");
  const normalized = normalizeUsername(username);
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(normalized), 350);
    return () => window.clearTimeout(timer);
  }, [normalized]);

  const search = useQuery({
    queryKey: ["contacts", "friend-search-for-contact", debounced],
    queryFn: () => api.searchUsers(debounced),
    enabled: open && debounced.length >= 2,
    staleTime: 30_000,
  });
  useEffect(() => {
    if (search.isError && debounced === normalized) toast.error(t("searchFailed"));
  }, [debounced, normalized, search.error, search.isError, toast]);

  const friends = (friendsQuery.data ?? []).filter((friend) => friend.accepted).sort((a, b) => {
    const score = Number(suggested(b, contact)) - Number(suggested(a, contact));
    return score || compareNames(a.displayName, b.displayName);
  });
  const shownFriends = friends.filter((friend) => matchesQuery(friend.displayName, query) || matchesQuery(friend.username, query));
  const resultFriends = debounced === normalized ? search.data ?? [] : [];
  const linkedContacts = contacts.data ?? [];
  const busy = link.isPending || send.isPending;

  const associate = async (friend: Friend) => {
    try {
      await link.mutateAsync({ friendUserId: friend.userId, contactId: contact.id });
      toast.success(t("linkedContactToFriend", { contact: contact.name, friend: friend.displayName }));
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const request = async (friend: { userId: string; username: string; displayName: string }) => {
    try {
      const result = await send.mutateAsync({ username: friend.username, contactId: contact.id });
      const name = result.displayName ?? friend.displayName;
      if (result.status === "sent") toast.success(t("requestSentTo", { name }));
      else if (result.status === "accepted") toast.success(t("alreadyInvitedYou", { name }));
      else if (result.status === "already_sent") toast.info(t("requestAlreadySent"));
      else if (result.status === "already_friends") toast.info(t("alreadyFriend", { name }));
      else {
        toast.error(t("accountGone"));
        return;
      }
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("linkContactToFriendTitle", { name: contact.name })}>
        <div className="space-y-3">
          <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">{t("linkContactToFriendSub")}</p>
          {friendsQuery.isLoading && <p className="text-sm text-gray-500">{t("loading")}</p>}
          {friendsQuery.isError && <ErrorCard error={friendsQuery.error} />}
          {!friendsQuery.isLoading && !friendsQuery.isError && friends.length === 0 && (
            <div className="space-y-3">
              <p className="text-sm text-gray-500">{t("noSeeuFriendsYet")}</p>
              <Button variant="secondary" full onClick={() => setUsername(contact.name)}>
                <Search className="h-4 w-4" />
                {t("findOnSeeu")}
              </Button>
            </div>
          )}
          {friends.length > 0 && (
            <>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchMyContacts")} className="pl-9" />
              </div>
              {shownFriends.map((friend) => {
                const other = linkedContacts.find((item) => item.linkedUserId === friend.userId);
                return (
                  <button
                    key={friend.userId}
                    type="button"
                    disabled={busy}
                    onClick={() => void associate(friend)}
                    className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-gray-50 disabled:opacity-50 dark:hover:bg-gray-800"
                  >
                    <Avatar name={friend.displayName} path={other?.photoPath} userId={friend.userId} size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{friend.displayName}</span>
                      <span className="block truncate text-xs text-gray-500">
                        {[handle(friend.username), other ? t("linkedTo", { name: other.name }) : null].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    {suggested(friend, contact) && <span className="text-xs font-medium text-brand-700">{t("suggested")}</span>}
                    {link.isPending && <span className="text-xs text-gray-500">{t("loading")}</span>}
                  </button>
                );
              })}
              {shownFriends.length === 0 && <p className="py-2 text-center text-sm text-gray-500">{t("noMatchingContact")}</p>}
            </>
          )}
          <div className="space-y-2 border-t border-gray-100 pt-3 dark:border-gray-800">
            <div>
              <h3 className="font-semibold">{t("findContactOnSeeu", { name: contact.name })}</h3>
              <p className="mt-1 text-sm text-gray-500">{t("findContactOnSeeuSub", { name: contact.name })}</p>
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-semibold text-gray-500">@</span>
              <Input value={username} onChange={(event) => setUsername(event.target.value)} placeholder={t("usernamePlaceholder")} className="pl-8" />
            </div>
            {(search.isFetching || normalized.length >= 2 && normalized !== debounced) && <p className="text-sm text-gray-500">{t("loading")}</p>}
            {search.isError && <ErrorCard error={search.error} />}
            {resultFriends.map((result) => {
              const accepted = friends.find((friend) => friend.userId === result.userId);
              return (
                <div key={result.userId} className="flex items-center gap-3">
                  <Avatar name={result.displayName} userId={result.userId} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{result.displayName}</span>
                    <span className="block truncate text-xs text-gray-500">{handle(result.username)}</span>
                  </span>
                  {result.relation === "friends" && accepted ? (
                    <Button size="sm" loading={link.isPending} disabled={busy} onClick={() => void associate(accepted)}>{t("link")}</Button>
                  ) : result.relation === "sent" ? (
                    <span className="text-xs text-gray-500">{t("requestSent")}</span>
                  ) : result.relation === "received" ? (
                    <Button size="sm" loading={send.isPending} disabled={busy} onClick={() => void request(result)}>{t("rsvpAccept")}</Button>
                  ) : (
                    <Button size="sm" loading={send.isPending} disabled={busy} onClick={() => void request(result)}>{t("add")}</Button>
                  )}
                </div>
              );
            })}
            {search.data?.length === 0 && debounced === normalized && <p className="text-sm text-gray-500">{t("noResults")}</p>}
          </div>
          {contacts.isError && <ErrorCard error={contacts.error} />}
        </div>
      </Sheet>
    </>
  );
}

function suggested(friend: Friend, contact: Contact): boolean {
  const contactFirst = normalizeText(contact.name.split(/\s+/)[0] ?? "");
  const friendFirst = normalizeText(friend.displayName.split(/\s+/)[0] ?? "");
  return contactFirst.length > 0 && contactFirst === friendFirst;
}
