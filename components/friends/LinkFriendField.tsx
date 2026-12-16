"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { HeartHandshake, Search, X } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorCard } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useContacts, useFriends } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import type { UserRelation } from "@/lib/domain/common";
import { compareNames, handle, normalizeUsername } from "@/lib/domain/text";
import { t } from "@/lib/i18n";

export interface FriendLinkChoice {
  userId: string;
  name: string;
  username: string;
  isFriend: boolean;
  relation: UserRelation;
}

export function LinkFriendField({ value, onChange }: { value: FriendLinkChoice | null; onChange(value: FriendLinkChoice | null): void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {value ? (
        <Card className="flex items-center gap-3 p-3">
          <Avatar name={value.name} userId={value.userId} size={42} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{value.name}</span>
            <span className="block truncate text-xs text-gray-500 dark:text-gray-400">
              {handle(value.username)} · {value.isFriend
                ? t("seeuFriendShort")
                : t(value.relation === "sent"
                  ? "requestAlreadySentLinked"
                  : value.relation === "received"
                    ? "requestReceivedAcceptOnSave"
                    : "requestSentOnSave")}
            </span>
          </span>
          <button
            type="button"
            aria-label={t("remove")}
            onClick={() => onChange(null)}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <X className="h-5 w-5" />
          </button>
        </Card>
      ) : (
        <Button variant="secondary" full onClick={() => setOpen(true)}><HeartHandshake className="h-5 w-5" />{t("linkToFriend")}</Button>
      )}
      <FriendPicker open={open} onClose={() => setOpen(false)} onSelect={(friend) => { onChange(friend); setOpen(false); }} />
    </>
  );
}

function FriendPicker({ open, onClose, onSelect }: { open: boolean; onClose(): void; onSelect(value: FriendLinkChoice): void }) {
  const [rawQuery, setRawQuery] = useState("");
  const query = normalizeUsername(rawQuery);
  const [debounced, setDebounced] = useState("");
  const contacts = useContacts();
  const friends = useFriends();
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query), 350);
    return () => window.clearTimeout(timer);
  }, [query]);
  const search = useQuery({
    queryKey: ["contacts", "friend-search", debounced],
    queryFn: () => api.searchUsers(debounced),
    enabled: open && debounced.length >= 2,
    staleTime: 30_000,
  });
  useEffect(() => {
    if (!open) setRawQuery("");
  }, [open]);
  const linked = new Set((contacts.data ?? []).map((contact) => contact.linkedUserId).filter((id): id is string => id !== null));
  const unlinked = (friends.data ?? [])
    .filter((friend) => friend.accepted && !linked.has(friend.userId))
    .sort((a, b) => compareNames(a.displayName, b.displayName));
  const searchResults = debounced === query ? search.data : undefined;

  return (
    <Sheet open={open} onClose={onClose} title={t("linkToFriend")}>
      <div className="space-y-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("contactLinkSheetSub")}</p>
        {unlinked.map((friend) => (
          <button
            key={friend.userId}
            type="button"
            onClick={() => onSelect({
              userId: friend.userId,
              name: friend.displayName,
              username: friend.username ?? "",
              isFriend: true,
              relation: "friends",
            })}
            className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <Avatar name={friend.displayName} userId={friend.userId} size={40} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{friend.displayName}</span>
              <span className="block truncate text-xs text-gray-500">{handle(friend.username)}</span>
            </span>
          </button>
        ))}
        <p className="pt-2 text-sm font-medium text-gray-500">{t("orFindByUsername")}</p>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
          <Input value={rawQuery} onChange={(event) => setRawQuery(event.target.value)} placeholder={t("usernamePlaceholder")} className="pl-9" />
        </div>
        {(search.isFetching || query.length >= 2 && debounced !== query) && <p className="text-sm text-gray-500">{t("loading")}</p>}
        {search.isError && debounced === query && <ErrorCard error={search.error} />}
        {searchResults?.map((result) => (
          <button
            key={result.userId}
            type="button"
            onClick={() => onSelect({
              userId: result.userId,
              name: result.displayName,
              username: result.username,
              isFriend: result.relation === "friends",
              relation: result.relation,
            })}
            className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <Avatar name={result.displayName} userId={result.userId} size={40} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{result.displayName}</span>
              <span className="block truncate text-xs text-gray-500">{handle(result.username)}</span>
            </span>
            <span className="text-xs text-gray-500">
              {t(result.relation === "friends"
                ? "seeuFriendShort"
                : result.relation === "sent"
                  ? "requestPendingShort"
                  : result.relation === "received"
                    ? "requestReceivedShort"
                    : "add")}
            </span>
          </button>
        ))}
        {searchResults?.length === 0 && <p className="text-sm text-gray-500">{t("noResults")}</p>}
        {contacts.isError && <ErrorCard error={contacts.error} />}
        {friends.isError && <ErrorCard error={friends.error} />}
      </div>
    </Sheet>
  );
}
