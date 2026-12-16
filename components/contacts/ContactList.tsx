"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookUser, CircleHelp, Search, UserPlus, UserRoundPlus, Users, X, Check } from "lucide-react";
import { ContactRow } from "@/components/shared/ContactRow";
import { FriendToContactCard } from "@/components/friends/FriendToContactCard";
import { AddFriendSheet, FriendSheet } from "@/components/friends/InviteActions";
import { Avatar } from "@/components/ui/Avatar";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, RowList, SectionTitle } from "@/components/ui/Card";
import { Chip, ChipRow } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorCard } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { ListSkeleton } from "@/components/ui/Skeleton";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Sheet } from "@/components/ui/Sheet";
import { TopBar } from "@/components/ui/TopBar";
import { useToast } from "@/components/ui/Toast";
import {
  useContacts,
  useFriends,
  useRemoveFriend,
  useRespondFriendRequest,
} from "@/lib/data/queries";
import { errorMessage } from "@/lib/errors";
import type { Contact, Friend } from "@/lib/domain/models";
import { compareNames, handle, matchesAny } from "@/lib/domain/text";
import { contactMatches, groupByDue, overdueCount, usedCategories } from "@/lib/domain/selectors";
import { t } from "@/lib/i18n";

type Sort = "due" | "name";

export function ContactList() {
  const router = useRouter();
  const toast = useToast();
  const contactsQuery = useContacts();
  const friendsQuery = useFriends();
  const respond = useRespondFriendRequest();
  const removeFriend = useRemoveFriend();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("due");
  const [addFriendOpen, setAddFriendOpen] = useState(false);
  const [initialFriendQuery, setInitialFriendQuery] = useState<string | undefined>();
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const all = contactsQuery.data ?? [];
  const friends = friendsQuery.data ?? [];
  const acceptedByUser = useMemo(() => new Map(friends.filter((friend) => friend.accepted).map((friend) => [friend.userId, friend])), [friends]);
  const incoming = friends.filter((friend) => !friend.accepted && friend.incoming);
  const outgoing = friends.filter((friend) => !friend.accepted && !friend.incoming);
  const unlinked = friends.filter((friend) => friend.accepted && !all.some((contact) => contact.linkedUserId === friend.userId))
    .sort((a, b) => compareNames(a.displayName, b.displayName));
  const categories = usedCategories(all);
  const filtered = all.filter((contact) => (!category || contact.categories.includes(category)) && contactMatches(contact, query));
  const unlinkedShown = category ? [] : unlinked.filter((friend) => matchesAny([friend.displayName, friend.username], query));
  const noPeople = all.length === 0 && friends.length === 0;
  const groups = groupByDue(filtered);
  const overdue = overdueCount(all);

  const respondToRequest = async (friend: Friend, accept: boolean) => {
    setBusy(friend.friendshipId);
    try {
      await respond.mutateAsync({ friendshipId: friend.friendshipId, accept });
      toast.success(accept ? t("nowFriendsWith", { name: friend.displayName }) : t("requestDeclined"));
      if (accept) {
        const fresh = await friendsQuery.refetch();
        const accepted = fresh.data?.find((item) => item.userId === friend.userId && item.accepted);
        if (accepted && !all.some((contact) => contact.linkedUserId === accepted.userId)) setSelectedFriend(accepted);
      }
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(null);
    }
  };
  const cancelRequest = async (friend: Friend) => {
    setBusy(friend.friendshipId);
    try {
      await removeFriend.mutateAsync(friend.friendshipId);
      toast.success(t("requestCancelled"));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(null);
    }
  };

  const openAddFriend = (prefill?: string) => {
    setInitialFriendQuery(prefill);
    setAddFriendOpen(true);
  };
  useEffect(() => {
    const friendQuery = new URLSearchParams(window.location.search).get("ami");
    if (friendQuery) {
      setInitialFriendQuery(friendQuery);
      setAddFriendOpen(true);
    }
  }, []);

  return (
    <>
      <TopBar
        title={t("contactsTitle")}
        helpTips={["contactsFriend", "contactsCreate", "contactsImport", "contactsUnlinked", "contactsRequest", "contactsSort"]}
        right={
          <Link
            href="/contacts/import"
            aria-label={t("importContacts")}
            className="flex h-10 w-10 items-center justify-center rounded-full text-brand-600 hover:bg-gray-100 dark:text-brand-300 dark:hover:bg-gray-800"
          >
            <BookUser className="h-5 w-5" />
          </Link>
        }
      />
      <main className="mx-auto max-w-2xl space-y-4 px-4 pb-8 pt-4">
        {contactsQuery.isLoading || friendsQuery.isLoading ? (
          <ListSkeleton rows={5} />
        ) : contactsQuery.isError ? (
          <ErrorCard error={contactsQuery.error} onRetry={() => void contactsQuery.refetch()} />
        ) : (
          <>
            <div className="relative">
              <div className="grid grid-cols-2 gap-2 pr-7">
                <Button
                  className="min-h-[82px] flex-col whitespace-normal px-2 text-center"
                  onClick={() => openAddFriend()}
                >
                  <UserRoundPlus className="h-5 w-5" />{t("addSeeuFriend")}
                </Button>
                <Button
                  variant="secondary"
                  className="min-h-[82px] flex-col whitespace-normal px-2 text-center"
                  onClick={() => router.push("/contacts/new")}
                >
                  <UserPlus className="h-5 w-5" />{t("addContact")}
                </Button>
              </div>
              <IconButton
                label={t("friendVsContactTitle")}
                className="absolute -right-3 -top-3 h-10 w-10"
                onClick={() => setHelpOpen(true)}
              >
                <CircleHelp className="h-5 w-5" />
              </IconButton>
            </div>

            {unlinkedShown.length > 0 && (
              <section>
                <SectionTitle>{t("friendsToAssociate")} <span className="text-sm font-normal text-gray-500">({unlinkedShown.length})</span></SectionTitle>
                <p className="mb-3 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{t("friendsToAssociateHelp")}</p>
                <div className="space-y-3">{unlinkedShown.map((friend) => <FriendToContactCard key={friend.userId} friend={friend} />)}</div>
              </section>
            )}

            {(incoming.length > 0 || outgoing.length > 0) && (
              <section className="space-y-3">
                {incoming.length > 0 && (
                  <div>
                    <SectionTitle>{t("friendRequestsReceived")}</SectionTitle>
                    <Card className="p-0"><RowList>{incoming.map((friend) => (
                      <PersonRow key={friend.friendshipId} friend={friend} subtitle={`${handle(friend.username)} · ${t("sentYouARequest")}`}>
                        <div className="flex shrink-0 gap-1">
                          <Button
                            size="sm"
                            variant="secondary"
                            aria-label={t("rsvpDecline")}
                            disabled={busy !== null}
                            onClick={() => void respondToRequest(friend, false)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            loading={busy === friend.friendshipId}
                            aria-label={t("rsvpAccept")}
                            disabled={busy !== null}
                            onClick={() => void respondToRequest(friend, true)}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                        </div>
                      </PersonRow>
                    ))}</RowList></Card>
                  </div>
                )}
                {outgoing.length > 0 && (
                  <div>
                    <SectionTitle>{t("friendRequestsSent")}</SectionTitle>
                    <Card className="p-0"><RowList>{outgoing.map((friend) => (
                      <PersonRow key={friend.friendshipId} friend={friend} subtitle={`${handle(friend.username)} · ${t("waitingForAnswer")}`}>
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={busy === friend.friendshipId}
                          disabled={busy !== null}
                          onClick={() => void cancelRequest(friend)}
                        >
                          {t("cancel")}
                        </Button>
                      </PersonRow>
                    ))}</RowList></Card>
                  </div>
                )}
              </section>
            )}

            {friendsQuery.isError && <ErrorCard error={friendsQuery.error} onRetry={() => void friendsQuery.refetch()} />}
            {noPeople ? (
              <EmptyState
                icon={<Users className="h-7 w-7" />}
                title={t("noContactsTitle")}
                description={t("noContactsMessage")}
                action={
                  <Button variant="secondary" onClick={() => router.push("/contacts/import")}>
                    <BookUser className="h-4 w-4" />{t("importFromPhone")}
                  </Button>
                }
              />
            ) : (
              <>
                <div className="space-y-3 pt-1">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
                    <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("contactsSearchHint")} className="pl-11 pr-11" />
                    {query && (
                      <button
                        type="button"
                        aria-label={t("clear")}
                        onClick={() => setQuery("")}
                        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-gray-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  {!!categories.length && <ChipRow>
                    <Chip active={!category} onClick={() => setCategory(null)}>{t("filterAll")}</Chip>
                    {categories.map((item) => (
                      <Chip
                        key={item}
                        active={category === item}
                        onClick={() => setCategory(category === item ? null : item)}
                      >
                        {item}
                      </Chip>
                    ))}
                  </ChipRow>}
                  <div className="flex items-center gap-2">
                    <p className="min-w-0 flex-1 text-sm text-gray-500 dark:text-gray-400">
                      {t("nContacts", { n: all.length })}
                      {acceptedByUser.size > 0 && ` · ${t("nFriends", { n: acceptedByUser.size })}`}
                      {overdue > 0 && <span className="font-semibold text-red-600"> · {t("nOverdue", { n: overdue })}</span>}
                    </p>
                    <SegmentedControl
                      value={sort}
                      onChange={setSort}
                      className="shrink-0"
                      options={[
                        { value: "due", label: t("sortDue") },
                        { value: "name", label: t("sortName") },
                      ]}
                    />
                  </div>
                </div>
                {filtered.length === 0 && unlinkedShown.length === 0 ? (
                  <EmptyState icon={<Search className="h-6 w-6" />} title={t("noResults")} description={t("tryAnotherSearch")} />
                ) : sort === "name" ? (
                  <Card className="p-0"><RowList>
                    {[
                      ...filtered.map((contact) => ({
                        name: contact.name,
                        node: (
                          <ContactRow
                            key={contact.id}
                            contact={contact}
                            friend={contact.linkedUserId ? acceptedByUser.get(contact.linkedUserId) : null}
                          />
                        ),
                      })),
                      ...unlinkedShown.map((friend) => ({
                        name: friend.displayName,
                        node: (
                          <PersonLink
                            key={friend.userId}
                            friend={friend}
                            onOpen={() => setSelectedFriend(friend)}
                          />
                        ),
                      })),
                    ].sort((a, b) => compareNames(a.name, b.name)).map((item) => item.node)}
                  </RowList></Card>
                ) : (
                  <div className="space-y-4">
                    {[
                      { title: t("groupOverdue"), contacts: groups.overdue },
                      { title: t("groupThisWeek"), contacts: groups.thisWeek },
                      { title: t("groupUpToDate"), contacts: groups.upToDate },
                    ].map(({ title, contacts }) => contacts.length ? (
                      <section key={title}>
                        <SectionTitle>{title} <span className="text-sm font-normal text-gray-500">({contacts.length})</span></SectionTitle>
                        <Card className="p-0">
                          <RowList>
                            {contacts.map((contact) => (
                              <ContactRow
                                key={contact.id}
                                contact={contact}
                                friend={contact.linkedUserId ? acceptedByUser.get(contact.linkedUserId) : null}
                              />
                            ))}
                          </RowList>
                        </Card>
                      </section>
                    ) : null)}
                    {unlinkedShown.length > 0 && <section>
                      <SectionTitle>{t("groupFriendsNoCard")} <span className="text-sm font-normal text-gray-500">({unlinkedShown.length})</span></SectionTitle>
                      <Card className="p-0">
                        <RowList>
                          {unlinkedShown.map((friend) => (
                            <PersonLink
                              key={friend.userId}
                              friend={friend}
                              onOpen={() => setSelectedFriend(friend)}
                            />
                          ))}
                        </RowList>
                      </Card>
                    </section>}
                  </div>
                )}
              </>
            )}
          </>
        )}
      </main>
      <AddFriendSheet open={addFriendOpen} initialQuery={initialFriendQuery} onClose={() => setAddFriendOpen(false)} />
      {selectedFriend && <FriendSheet friend={selectedFriend} open onClose={() => setSelectedFriend(null)} />}
      <FriendHelpSheet open={helpOpen} onClose={() => setHelpOpen(false)} />
    </>
  );
}

function PersonRow({ friend, subtitle, children }: { friend: Friend; subtitle: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-3 py-3">
      <Avatar name={friend.displayName} userId={friend.userId} size={44} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{friend.displayName}</span>
        <span className="block truncate text-xs text-gray-500">{subtitle}</span>
      </span>
      {children}
    </div>
  );
}

function PersonLink({ friend, onOpen }: { friend: Friend; onOpen(): void }) {
  return (
    <button type="button" onClick={onOpen} className="flex min-h-[68px] w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-800">
      <Avatar name={friend.displayName} userId={friend.userId} size={42} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold">{friend.displayName}</span>
        <span className="block truncate text-xs text-gray-500">{handle(friend.username)} · {t("friendNoCard")}</span>
      </span>
    </button>
  );
}

function FriendHelpSheet({ open, onClose }: { open: boolean; onClose(): void }) {
  const blocks = [
    ["helpContactTitle", "helpContactText"],
    ["helpFriendTitle", "helpFriendText"],
    ["helpLinkTitle", "helpLinkText"],
  ] as const;
  return (
    <Sheet open={open} onClose={onClose} title={t("friendVsContactTitle")}>
      <div className="space-y-4">
        {blocks.map(([title, text]) => <div key={title}>
          <h3 className="font-semibold">{t(title)}</h3>
          <p className="mt-1 text-sm leading-relaxed text-gray-500 dark:text-gray-400">{t(text)}</p>
        </div>)}
      </div>
    </Sheet>
  );
}
