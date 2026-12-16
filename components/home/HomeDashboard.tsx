"use client";

import {
  AlarmClock,
  Cake,
  CalendarDays,
  CalendarHeart,
  CalendarPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Clock3,
  Compass,
  Plus,
  Settings,
  Star,
  Users,
} from "lucide-react";
import { Fragment, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AgendaCalendar } from "@/components/home/AgendaCalendar";
import { FeedSection } from "@/components/home/FeedSection";
import { PushBanner } from "@/components/home/PushBanner";
import { ProposedSlotsForDay, ToFixSection } from "@/components/home/ToFixSection";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card, RowList, SectionTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorCard } from "@/components/ui/Feedback";
import { HomeOnboarding } from "@/components/onboarding/HomeOnboarding";
import { PageHelp } from "@/components/onboarding/PageHelp";
import { MarkSeenSheet, SeeSoonSheet, SnoozeSheet } from "@/components/contacts/QuickSheets";
import { InviteCard } from "@/components/friends/InviteCard";
import { RdvStatusActions } from "@/components/rdv/StatusActions";
import { ContactRow } from "@/components/shared/ContactRow";
import { RdvRow } from "@/components/shared/RdvRow";
import { useContacts, useFriends, useIncomingInvites, usePlannedRdv } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { errorMessage } from "@/lib/errors";
import { birthdayShowAge, formatDayMonth, greeting, today } from "@/lib/domain/dates";
import { birthdaysThisWeek, birthdaysToday, groupOrdered, onlyMarked, overdueCount, toRecontact } from "@/lib/domain/selectors";
import { rdvNeedsConfirmation, rdvPhase, rdvSlotsOpen, type Contact } from "@/lib/domain/models";
import { t } from "@/lib/i18n";
import { useSession } from "@/lib/session";
import { useToast } from "@/components/ui/Toast";
import { useQueryClient } from "@tanstack/react-query";
import { refreshData } from "@/lib/data/queries";
import { PartnerAdSlot } from "@/components/ads/PartnerAds";
import { features } from "@/lib/config";

type HomeSection = "agenda" | "friends" | "explore";
type AgendaFilter = "all" | "mine" | "invited";
const maxDue = 8;
const maxAgendaDays = 10;

export function HomeDashboard() {
  const router = useRouter();
  const session = useSession();
  const profile = session.profile;
  const [section, setSection] = useState<HomeSection>("agenda");
  const now = new Date();

  const newPath = section === "friends" ? "/rdv/new?vis=contacts" : section === "explore" ? "/rdv/new?vis=public" : "/rdv/new";
  return (
    <>
      <HomeOnboarding />
      <main className="mx-auto w-full max-w-2xl space-y-4 px-4 pb-28 pt-4">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
          <h1 className="text-[30px] font-extrabold leading-tight text-gray-900 dark:text-gray-100">
            {profile?.displayName
              ? t("greetingName", {
                  greeting: greeting(now),
                  name: profile.displayName.split(/\s+/)[0] ?? "",
                })
              : t("greetingAlone", { greeting: greeting(now) })}
          </h1>
          <p className="mt-1 text-base text-gray-500">{formatDayMonth(now)}</p>
          </div>
          <div className="flex items-center gap-1">
            <PageHelp tips={["homeSections", "homeAddFirst", "homeBirthday", "homeToConfirm", "homeDue", "homeAgenda", "homeFab", "homeFeed"]} />
            <button
              type="button"
              aria-label={t("settings")}
              onClick={() => router.push("/settings")}
              className="rounded-full p-2 text-brand-700 hover:bg-gray-100 dark:text-brand-300 dark:hover:bg-gray-800"
            >
              <Settings className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className={`grid gap-2 ${features.publicEvents ? "grid-cols-3" : "grid-cols-2"}`}>
          <button
            type="button"
            onClick={() => setSection("agenda")}
            className={homeTabClass(section === "agenda", "border-brand-600 bg-brand-600 text-white shadow-lg")}
          >
            <CalendarHeart className="h-6 w-6" />{t("homeAgenda")}
          </button>
          <button
            type="button"
            onClick={() => setSection("friends")}
            className={homeTabClass(section === "friends", "border-violet-600 bg-violet-600 text-white shadow-lg")}
          >
            <Users className="h-6 w-6" />{t("homeFriends")}
          </button>
          {features.publicEvents && (
            <button
              type="button"
              onClick={() => setSection("explore")}
              className={homeTabClass(section === "explore", "border-emerald-600 bg-emerald-600 text-white shadow-lg")}
            >
              <Compass className="h-6 w-6" />{t("homeExplore")}
            </button>
          )}
        </div>
        {section === "agenda" ? <AgendaHome now={now} /> : <FeedSection scope={section === "explore" ? "public" : "contacts"} />}
      </main>
      <button
        type="button"
        aria-label={t("newRdv")}
        onClick={() => router.push(newPath)}
        className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] right-5 z-20 grid h-14 w-14
          place-items-center rounded-full bg-brand-600 text-white shadow-lg hover:bg-brand-700"
      >
        <Plus className="h-7 w-7" />
      </button>
    </>
  );
}

function homeTabClass(active: boolean, activeClass: string): string {
  const idleClass = "border-gray-200 bg-white text-gray-900 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-100";
  return `flex min-h-[86px] flex-col items-center justify-center gap-2 rounded-2xl border text-sm font-bold ${active ? activeClass : idleClass}`;
}

function AgendaHome({ now }: { now: Date }) {
  const router = useRouter();
  const toast = useToast();
  const client = useQueryClient();
  const contacts = useContacts();
  const planned = usePlannedRdv();
  const incoming = useIncomingInvites();
  const friends = useFriends();
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [filter, setFilter] = useState<AgendaFilter>("all");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [quickContact, setQuickContact] = useState<Contact | null>(null);
  const [snoozeContact, setSnoozeContact] = useState<Contact | null>(null);
  const [seeSoonOpen, setSeeSoonOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const plannedItems = planned.data ?? [];
  const toConfirm = plannedItems.filter((rdv) => rdvNeedsConfirmation(rdv, now));
  const upcoming = plannedItems.filter((rdv) =>
    !rdvSlotsOpen(rdv) && (rdvPhase(rdv, now) === "upcoming" || rdvPhase(rdv, now) === "now"),
  );
  const toFixAll = plannedItems.filter((rdv) => rdvSlotsOpen(rdv) && rdv.eventId !== null);
  const due = useMemo(() => toRecontact(contacts.data ?? []), [contacts.data]);
  const todayBirthdays = useMemo(() => birthdaysToday(contacts.data ?? []), [contacts.data]);
  const weekBirthdays = useMemo(() => birthdaysThisWeek(contacts.data ?? []), [contacts.data]);
  const invites = incoming.data ?? [];
  const acceptedFriendCount = friends.data?.filter((friend) => friend.accepted).length ?? 0;
  const hasFriends = acceptedFriendCount > 0;
  const matchesFilter = (rdv: (typeof plannedItems)[number]) =>
    filter === "all" ||
    (filter === "mine"
      ? rdv.event === null || rdv.event.organizerId === rdv.userId
      : rdv.event !== null && rdv.event.organizerId !== rdv.userId);
  const filteredPlanned = plannedItems.filter(matchesFilter);
  const visible = (selectedDay
    ? plannedItems.filter((rdv) => !rdvSlotsOpen(rdv) && rdv.appointmentAt.toDateString() === selectedDay.toDateString())
    : upcoming
  ).filter(matchesFilter);
  const toFix = toFixAll.filter(matchesFilter);
  const dayGroups = groupOrdered(
    [...visible].sort((a, b) => a.appointmentAt.getTime() - b.appointmentAt.getTime()),
    (rdv) => rdv.appointmentAt.toDateString(),
  );
  const hasGuest = plannedItems.some((rdv) => rdv.event !== null && rdv.event.organizerId !== rdv.userId);

  const toggle = (id: string) => setCollapsed((state) => ({ ...state, [id]: !state[id] }));
  const run = async (action: () => Promise<unknown>, success?: string): Promise<boolean> => {
    setBusy(true);
    try {
      await action();
      await refreshData(client);
      if (success) toast.success(success);
      return true;
    } catch (error) {
      toast.error(errorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PushBanner />
      {incoming.isError && <ErrorCard error={incoming.error} onRetry={() => void incoming.refetch()} />}
      {invites.length > 0 && <section>
        <SectionTitle>{t("invitationsReceived", { n: invites.length })}</SectionTitle>
        <div className="space-y-2">
          {invites.map((invite) => <InviteCard key={invite.id} invite={invite} />)}
        </div>
      </section>}

      {contacts.isError && !contacts.data ? (
        <ErrorCard error={contacts.error} onRetry={() => void contacts.refetch()} />
      ) : contacts.isLoading ? (
        <Card className="h-40 animate-pulse" />
      ) : (contacts.data?.length ?? 0) === 0 && plannedItems.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Users className="h-8 w-8" />}
            title={t(hasFriends ? "welcomeFriendsTitle" : "welcomeTitle")}
            description={hasFriends ? t("welcomeFriendsMessage", { n: acceptedFriendCount }) : t("welcomeMessage")}
            action={
              <div className="flex flex-col gap-2">
                <Button onClick={() => router.push("/contacts/new")}>{t("addFirstContact")}</Button>
                <Button variant="secondary" onClick={() => router.push("/contacts")}>{t("manageContacts")}</Button>
              </div>
            }
          />
        </Card>
      ) : <>
        {contacts.data?.length ? <div className="grid grid-cols-3 divide-x divide-gray-200 rounded-2xl bg-gray-100 py-3 dark:divide-gray-700 dark:bg-gray-800">
          <Stat
            icon={<Users className="h-4 w-4" />}
            value={contacts.data.length}
            label={t("statContacts", { n: contacts.data.length, contact: "", contacts: "" })}
            onClick={() => router.push("/contacts")}
          />
          <Stat
            icon={<AlarmClock className="h-4 w-4" />}
            value={overdueCount(contacts.data)}
            label={t("statOverdue")}
            onClick={() => router.push("/contacts")}
          />
          <Stat icon={<CalendarDays className="h-4 w-4" />} value={upcoming.length + toFixAll.length} label={t("statUpcoming")} />
        </div> : null}

        {todayBirthdays.map((contact) => <BirthdayCard key={contact.id} contact={contact} />)}

        {toConfirm.length > 0 && (
          <section>
            <SectionTitle>{t("didTheyHappen")}</SectionTitle>
            <Card className="p-0">
              <RowList>
                {toConfirm.map((rdv) => (
                  <div key={rdv.id}>
                    <RdvRow rdv={rdv} showStatus={false} />
                    <div className="px-4 pb-3"><RdvStatusActions rdv={rdv} /></div>
                  </div>
                ))}
              </RowList>
            </Card>
          </section>
        )}

        {contacts.data?.length ? <section>
          <SectionTitle
            action={
              <div className="flex items-center gap-1">
                {due.length > maxDue && (
                  <button
                    type="button"
                    onClick={() => router.push("/contacts")}
                    className="text-sm font-semibold text-brand-700 dark:text-brand-300"
                  >
                    {t("seeAllN", { n: due.length })}
                  </button>
                )}
                <button
                  type="button"
                  aria-label={t("addSeeSoon")}
                  onClick={() => setSeeSoonOpen(true)}
                  className="rounded-full p-2 text-brand-700 hover:bg-gray-100 dark:text-brand-300 dark:hover:bg-gray-800"
                >
                  <Plus className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label={t("toReconnect")}
                  onClick={() => toggle("due")}
                  className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  {collapsed.due ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
                </button>
              </div>
            }
          >
            {t("toReconnect")}
          </SectionTitle>
          {!collapsed.due && (
            <>
            <p className="mb-2 text-sm text-gray-500">{t("keepInTouchHelp")}</p>
            {due.length === 0 ? (
              <Card>
                <p className="font-semibold">{t("allUpToDate")}</p>
                <p className="mt-1 text-sm text-gray-500">{t("allUpToDateMessage")}</p>
              </Card>
            ) : (
              <div className="space-y-2">
                {due.slice(0, maxDue).map((contact) => (
                  <Card key={contact.id} className="p-0">
                    <RowList>
                      <div>
                        <ContactRow contact={contact} />
                        <div className="flex gap-2 px-3 pb-3">
                          <Button size="sm" full onClick={() => router.push(`/rdv/new?contact=${contact.id}`)}>
                            <CalendarPlus className="h-4 w-4" />{t("plan")}
                          </Button>
                          <Button size="sm" full variant="secondary" disabled={busy} onClick={() => setQuickContact(contact)}>
                            <Check className="h-4 w-4" />{t("seen")}
                          </Button>
                          {onlyMarked(contact) ? (
                            <Button
                              size="sm"
                              full
                              variant="ghost"
                              disabled={busy}
                              onClick={() => void run(
                                () => api.setSeeSoon(contact.id, false),
                                t("removedFromList", { name: contact.name }),
                              )}
                            >
                              <Star className="h-4 w-4" />{t("remove")}
                            </Button>
                          ) : (
                            <Button size="sm" full variant="ghost" disabled={busy} onClick={() => setSnoozeContact(contact)}>
                              <Clock3 className="h-4 w-4" />{t("snooze")}
                            </Button>
                          )}
                        </div>
                      </div>
                    </RowList>
                  </Card>
                ))}
              </div>
            )}
            </>
          )}
        </section> : null}

        {weekBirthdays.length > 0 && (
          <section>
            <SectionTitle>{t("birthdaysThisWeek")}</SectionTitle>
            <Card className="p-0">
              <RowList>
                {weekBirthdays.map(([contact, birthday]) => (
                  <ContactRow
                    key={contact.id}
                    contact={contact}
                    trailing={
                      <span className="flex items-center gap-1 text-xs font-semibold text-pink-700 dark:text-pink-300">
                        <Cake className="h-4 w-4" />
                        {t("inNDays", { n: birthday.days, demain: t("tomorrow") })}
                      </span>
                    }
                  />
                ))}
              </RowList>
            </Card>
          </section>
        )}

        <section>
          <SectionTitle
            action={
              <button
                type="button"
                onClick={() => toggle("agenda")}
                aria-label={t("nextRdvs")}
                className="rounded-full p-2 text-gray-500"
              >
                {collapsed.agenda ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
              </button>
            }
          >
            {t("nextRdvs")}
          </SectionTitle>
          {!collapsed.agenda && <>
            <AgendaCalendar planned={plannedItems} selected={selectedDay} onSelect={setSelectedDay} />
            {selectedDay && (
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                className="my-2 rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700 dark:bg-brand-950 dark:text-brand-300"
              >
                {formatDayMonth(selectedDay)} ×
              </button>
            )}
            {selectedDay && <p className="text-sm text-gray-500">{t("calendarDayEvents", { n: visible.length })}</p>}
            {planned.isError && !planned.data ? (
              <ErrorCard error={planned.error} onRetry={() => void planned.refetch()} />
            ) : planned.isLoading ? (
              <Card className="mt-3 h-24 animate-pulse" />
            ) : (
              <>
                {visible.length === 0 && !selectedDay && upcoming.length === 0 && toFixAll.length === 0 && (
                  <Card className="mt-3 text-center">
                    <p className="font-semibold">{t("noRdvPlanned")}</p>
                    <p className="mt-1 text-sm text-gray-500">{t("noRdvPlannedMessage")}</p>
                    <Button className="mt-3" onClick={() => router.push("/rdv/new")}><CalendarPlus className="h-4 w-4" />{t("plan")}</Button>
                  </Card>
                )}
                {hasGuest && (upcoming.length > 0 || toFixAll.length > 0) && (
                  <div className="my-3 flex gap-2">
                    {(["all", "mine", "invited"] as AgendaFilter[]).map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setFilter(value)}
                        className={`rounded-full px-3 py-1.5 text-sm ${
                          filter === value
                            ? "bg-brand-600 text-white"
                            : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"
                        }`}
                      >
                        {t(value === "all" ? "filterAll" : value === "mine" ? "filterMine" : "filterInvited")}
                      </button>
                    ))}
                  </div>
                )}
                {selectedDay && (
                  <ProposedSlotsForDay
                    planned={filteredPlanned}
                    day={selectedDay}
                    showEmpty={visible.length === 0 && filter === "all"}
                  />
                )}
                {visible.length === 0 && selectedDay && filter === "mine" && <p className="mt-3 text-center text-sm text-gray-500">{t("noMineUpcoming")}</p>}
                {visible.length === 0 && selectedDay && filter === "invited" && (
                  <p className="mt-3 text-center text-sm text-gray-500">{t("noInvitedUpcoming")}</p>
                )}
                {visible.length === 0 && !selectedDay && (upcoming.length > 0 || toFixAll.length > 0) && toFix.length === 0 && (
                  <p className="my-3 text-center text-sm text-gray-500">
                    {filter === "mine" ? t("noMineUpcoming") : t("noInvitedUpcoming")}
                  </p>
                )}
                {(visible.length > 0 || (!selectedDay && toFix.length > 0)) && (
                  <>
                    {!selectedDay && <ToFixSection planned={toFix} />}
                    <div className="mt-3 space-y-3">{dayGroups.slice(0, maxAgendaDays).map(([day, items], index) => <Fragment key={day}>
                      <section>
                        <SectionTitle>{formatDayMonth(items[0]?.appointmentAt ?? now)}</SectionTitle>
                        <Card className="p-0">
                          <RowList>
                            {items.map((rdv) => <RdvRow key={rdv.id} rdv={rdv} showOwner />)}
                          </RowList>
                        </Card>
                      </section>
                      {index === 0 && <PartnerAdSlot placement="homeAgenda" />}
                    </Fragment>)}</div>
                    {dayGroups.length > maxAgendaDays && (
                      <p className="pt-2 text-center text-sm text-gray-500">
                        {t("moreRdvs", { n: dayGroups.slice(maxAgendaDays).reduce((count, [, items]) => count + items.length, 0) })}
                      </p>
                    )}
                  </>
                )}
              </>
            )}
          </>}
          {planned.data && (collapsed.agenda || dayGroups.length === 0) && <PartnerAdSlot placement="homeAgenda" />}
        </section>
      </>}

      {quickContact && <MarkSeenSheet contact={quickContact} open onClose={() => setQuickContact(null)} />}
      {snoozeContact && <SnoozeSheet contact={snoozeContact} open onClose={() => setSnoozeContact(null)} />}
      <SeeSoonSheet
        open={seeSoonOpen}
        onClose={() => setSeeSoonOpen(false)}
        excludeIds={due.map((contact) => contact.id)}
      />
    </>
  );
}

function Stat({ icon, value, label, onClick }: { icon: React.ReactNode; value: number; label: string; onClick?: () => void }) {
  const content = (
    <>
      <div className="flex items-center justify-center gap-1 text-gray-500">
        {icon}
        <strong className="text-xl text-gray-900 dark:text-gray-100">{value}</strong>
      </div>
      <span className="truncate text-xs text-gray-500">{label}</span>
    </>
  );
  return onClick ? (
    <button type="button" aria-label={label} onClick={onClick} className="flex flex-col items-center text-center">
      {content}
    </button>
  ) : (
    <div className="flex flex-col items-center text-center">{content}</div>
  );
}

function BirthdayCard({ contact }: { contact: Contact }) {
  const router = useRouter();
  const info = contact.birthday ? new Date(`${contact.birthday}T00:00:00`) : null;
  const yearAge = info ? today().getFullYear() - info.getFullYear() : 0;
  return <Card className="border-pink-200 bg-pink-50 dark:border-pink-900 dark:bg-pink-950/30">
    <button type="button" onClick={() => router.push(`/contacts/${contact.id}`)} className="flex w-full items-center gap-3 text-left">
      <Avatar name={contact.name} path={contact.photoPath} size={44} userId={contact.linkedUserId} />
      <span>
        <strong className="block text-pink-900 dark:text-pink-100">{t("birthdayOf", { name: contact.name })}</strong>
        <span className="text-sm text-pink-800 dark:text-pink-200">
          {birthdayShowAge({ days: 0, age: yearAge })
            ? `${t("turnsToday", { n: yearAge })} · ${t("nYearsOld", { n: yearAge })} `
            : ""}
          {t("wishThem")}
        </span>
      </span>
    </button>
    <div className="mt-3 flex gap-2">
      {contact.phone && (
        <a
          className="flex-1 rounded-xl bg-white px-3 py-2 text-center text-sm font-semibold dark:bg-gray-900"
          href={`sms:${contact.phone.replace(/\s+/g, "")}`}
        >
          {t("messageShort")}
        </a>
      )}
      <Button full size="sm" variant="secondary" onClick={() => router.push(`/rdv/new?contact=${contact.id}`)}>
        <CalendarPlus className="h-4 w-4" />{t("plan")}
      </Button>
    </div>
  </Card>;
}

