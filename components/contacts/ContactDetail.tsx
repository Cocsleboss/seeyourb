"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import {
  Ban,
  Cake,
  CalendarPlus,
  Check,
  Clock3,
  Ellipsis,
  Flag,
  Hand,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  Pencil,
  Phone,
  Star,
  Trash2,
  UserRound,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PhotoSection } from "@/components/photos/PhotoSection";
import { ReportSheet } from "@/components/events/Moderation";
import { ContactFriendLink } from "@/components/contacts/ContactFriendLink";
import { FrequencySheet, MarkSeenSheet, SnoozeSheet } from "@/components/contacts/QuickSheets";
import { FriendSheet } from "@/components/friends/InviteActions";
import { Avatar } from "@/components/ui/Avatar";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, SectionTitle } from "@/components/ui/Card";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { ErrorCard } from "@/components/ui/Feedback";
import { Sheet } from "@/components/ui/Sheet";
import { TopBar } from "@/components/ui/TopBar";
import { useToast } from "@/components/ui/Toast";
import { DueBadge } from "@/components/shared/DueBadge";
import { RdvRow } from "@/components/shared/RdvRow";
import {
  useBlockUser,
  useContact,
  useContactRdvs,
  useFriendCity,
  useFriends,
  useMuteUser,
  useMutes,
  useRemoveFriend,
  useUnmuteUser,
} from "@/lib/data/queries";
import { useContactActions } from "@/components/contacts/hooks";
import { errorMessage } from "@/lib/errors";
import { contactCityLabel, type Friend } from "@/lib/domain/models";
import {
  birthdayShowAge,
  effectiveDueDate,
  formatDateLong,
  frequencyLabel,
  nextBirthday,
  parseDay,
} from "@/lib/domain/dates";
import { handle } from "@/lib/domain/text";
import { t } from "@/lib/i18n";

export function ContactDetail() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const contactQuery = useContact(params.id);
  const friendsQuery = useFriends();
  const contact = contactQuery.data ?? null;
  const rdvs = useContactRdvs(params.id);
  const city = useFriendCity(contact?.linkedUserId ?? "");
  const mutes = useMutes();
  const { remove, seeSoon, wave } = useContactActions();
  const mute = useMuteUser();
  const unmute = useUnmuteUser();
  const block = useBlockUser();
  const removeFriend = useRemoveFriend();
  const toast = useToast();
  const [markSeenOpen, setMarkSeenOpen] = useState(false);
  const [snoozeOpen, setSnoozeOpen] = useState(false);
  const [frequencyOpen, setFrequencyOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);

  if (contactQuery.isLoading) {
    return (
      <>
        <TopBar title="" back />
        <main className="mx-auto max-w-2xl p-8 text-center text-gray-500">{t("loading")}</main>
      </>
    );
  }
  if (contactQuery.isError) {
    return (
      <>
        <TopBar title="" back />
        <main className="mx-auto max-w-2xl p-4">
          <ErrorCard error={contactQuery.error} onRetry={() => void contactQuery.refetch()} />
        </main>
      </>
    );
  }
  if (!contact) {
    return (
      <>
        <TopBar title={t("contactNotFound")} back />
        <main className="mx-auto max-w-2xl p-4">
          <Button variant="secondary" onClick={() => router.replace("/contacts")}>
            {t("seeMyContacts")}
          </Button>
        </main>
      </>
    );
  }

  const friend = friendsQuery.data?.find((item) => item.accepted && item.userId === contact.linkedUserId) ?? null;
  const pendingRequest = friendsQuery.data?.find((item) => !item.accepted && !item.incoming && item.contactId === contact.id) ?? null;
  const muted = mutes.data?.some((item) => item.targetUser === contact.linkedUserId) ?? false;
  const birthday = nextBirthday(contact.birthday);
  const snoozed = contact.snoozeUntil !== null && contact.snoozeUntil > contact.nextDueDate;
  const cityName = contact.linkedUserId ? city.data : contactCityLabel(contact);
  const phoneDigits = contact.phone?.replace(/[^\d+]/g, "") ?? "";
  const whatsappDigits = contact.phone?.replace(/\D/g, "") ?? "";
  const phoneHref = contact.phone ? `tel:${phoneDigits}` : null;
  const smsHref = contact.phone ? `sms:${phoneDigits}` : null;
  const upcoming = (rdvs.data ?? [])
    .filter((item) => item.status === "planifie" && item.appointmentAt.getTime() >= Date.now())
    .sort((a, b) => a.appointmentAt.getTime() - b.appointmentAt.getTime());
  const upcomingIds = new Set(upcoming.map((item) => item.id));
  const past = (rdvs.data ?? []).filter((item) => !upcomingIds.has(item.id));

  const toggleSeeSoon = async () => {
    try {
      await seeSoon.mutateAsync({ contactId: contact.id, value: !contact.seeSoon });
      toast.success(t(contact.seeSoon ? "removedFromSeeSoon" : "addedToSeeSoonHome"));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const toggleMute = async () => {
    if (!contact.linkedUserId) return;
    try {
      if (muted) {
        await unmute.mutateAsync(contact.linkedUserId);
        toast.success(t("personUnmuted", { name: contact.name }));
      } else {
        await mute.mutateAsync(contact.linkedUserId);
        toast.success(t("personMuted", { name: contact.name }));
      }
      setMenuOpen(false);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const sendWave = async () => {
    if (!contact.linkedUserId) return;
    try {
      await wave.mutateAsync(contact.linkedUserId);
      toast.success(t("wantToMeetSent", { name: contact.name }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const deleteContact = async () => {
    await remove.mutateAsync(contact);
    toast.success(t("contactDeleted"));
    router.replace("/contacts");
  };
  const blockPerson = async () => {
    if (!contact.linkedUserId) return;
    if (contact) await remove.mutateAsync(contact);
    await block.mutateAsync(contact.linkedUserId);
    toast.success(t("blockedAndDeleted", { name: contact.name }));
    router.replace("/contacts");
  };
  return (
    <>
      <TopBar
        title={contact.name}
        back
        helpTips={["contactFollowUp", "contactActions", "contactSeeSoon", "contactFriend"]}
        right={
          <>
            <Link
              href={`/contacts/${contact.id}/edit`}
              aria-label={t("edit")}
              className="flex h-10 w-10 items-center justify-center rounded-full text-brand-600 hover:bg-gray-100 dark:text-brand-300 dark:hover:bg-gray-800"
            >
              <Pencil className="h-5 w-5" />
            </Link>
            {contact.linkedUserId && (
              <IconButton label={t("moreActions")} onClick={() => setMenuOpen(true)}>
                <Ellipsis className="h-5 w-5" />
              </IconButton>
            )}
          </>
        }
      />
      <main className="mx-auto max-w-2xl space-y-5 px-4 pb-8 pt-5">
        <header className="flex flex-col items-center text-center">
          <Avatar name={contact.name} path={contact.photoPath} userId={contact.linkedUserId} size={100} />
          <h2 className="mt-3 text-[28px] font-extrabold leading-tight">{contact.name}</h2>
          {contact.categories.length > 0 && (
            <div className="mt-2 flex flex-wrap justify-center gap-1.5">
              {contact.categories.map((category) => (
                <span key={category} className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium dark:bg-gray-800">
                  {category}
                </span>
              ))}
            </div>
          )}
          {contact.linkedUserId && (
            <span
              className={[
                "mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand-50",
                "px-4 py-2 text-sm font-semibold text-brand-700 dark:bg-gray-800 dark:text-brand-200",
              ].join(" ")}
            >
              <UserRound className="h-4 w-4" />{t("friendPill")}
            </span>
          )}
          {birthday && birthday.days <= 30 && (
            <p className="mt-3 flex items-center gap-2 text-center text-base text-pink-600 dark:text-pink-400">
              <Cake className="h-5 w-5" />
              {birthday.days === 0
                ? t("birthdayToday")
                : birthday.days === 1
                  ? t("birthdayTomorrow")
                  : t("birthdayInDays", { n: birthday.days })}
              {birthdayShowAge(birthday) ? ` (${t("ageSuffix", { n: birthday.age })})` : ""}
            </p>
          )}
        </header>

        <Card className="space-y-3">
          <DueBadge contact={contact} className="px-4 py-2 text-sm" />
          <InfoLine label={t("lastMeeting")} value={contact.lastMeetingDate ? formatDateLong(parseDay(contact.lastMeetingDate)) : t("notRecordedYet")} />
          {contact.frequencyUnit !== "never" && (
            <InfoLine
              label={t("nextDue")}
              value={`${formatDateLong(parseDay(effectiveDueDate(contact)))}${snoozed ? ` ${t("snoozedSuffix")}` : ""}`}
            />
          )}
          <button
            type="button"
            onClick={() => setFrequencyOpen(true)}
            className="flex w-full items-center gap-3 rounded-lg py-1 text-left hover:bg-gray-50 dark:hover:bg-gray-800"
          >
            <span className="flex-1"><InfoLine label={t("frequency")} value={frequencyLabel(contact.frequencyValue, contact.frequencyUnit)} /></span>
            <Pencil className="h-4 w-4 shrink-0 text-brand-600" />
          </button>
        </Card>

        <div className="space-y-2">
          <Button size="lg" full onClick={() => router.push(`/rdv/new?contact=${contact.id}`)}>
            <CalendarPlus className="h-5 w-5" />{t("planRdv")}
          </Button>
          <div className="grid grid-cols-2 gap-2">
            <Button size="lg" variant="secondary" full onClick={() => setMarkSeenOpen(true)}>
              <Check className="h-5 w-5" />{t("seenToday")}
            </Button>
            <Button size="lg" variant="secondary" full onClick={() => setSnoozeOpen(true)}>
              <Clock3 className="h-5 w-5" />{t("snooze")}
            </Button>
          </div>
          <Button
            size="lg"
            full
            variant={contact.seeSoon ? "outline" : "secondary"}
            loading={seeSoon.isPending}
            onClick={() => void toggleSeeSoon()}
          >
            <Star className="h-5 w-5" />{t(contact.seeSoon ? "inSeeSoonRemove" : "seeSoonTitle")}
          </Button>
        </div>

        <section>
          <SectionTitle>{t("seeuFriend")}</SectionTitle>
          {friendsQuery.isError && (
            <ErrorCard error={friendsQuery.error} onRetry={() => void friendsQuery.refetch()} />
          )}
          {pendingRequest && !contact.linkedUserId ? (
            <Card className="space-y-2 border-brand-200 bg-brand-50 dark:border-brand-900 dark:bg-brand-950/30">
              <p className="font-semibold">{t("friendRequestPending")}</p>
              <p className="text-sm text-gray-500">{pendingRequest.displayName} · {handle(pendingRequest.username)}</p>
              <p className="text-sm leading-relaxed text-gray-500">{t("friendRequestPendingHelp", { name: contact.name })}</p>
              <Button
                size="sm"
                variant="secondary"
                loading={removeFriend.isPending}
                onClick={async () => {
                  try {
                    await removeFriend.mutateAsync(pendingRequest.friendshipId);
                    toast.success(t("requestCancelled"));
                  } catch (error) {
                    toast.error(errorMessage(error));
                  }
                }}
              >
                {t("cancelRequest")}
              </Button>
            </Card>
          ) : contact.linkedUserId ? (
            <Card className="space-y-3">
              <div className="flex items-center gap-3">
                <Avatar name={friend?.displayName ?? contact.name} userId={contact.linkedUserId} size={40} />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                  {friend
                    ? `${friend.displayName}${friend.username ? ` · @${friend.username}` : ""}`
                    : t("linkedToAccount")}
                </span>
              </div>
              <p className="text-sm text-gray-500">{t("friendCanShare")}</p>
              {friend?.username && (
                <Button variant="secondary" full onClick={() => router.push(`/u/${friend.username}`)}>
                  <UserRound className="h-4 w-4" />{t("seeSeeuProfile")}
                </Button>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" size="sm" full loading={wave.isPending} onClick={() => void sendWave()}>
                  <HandIcon />{t("wantToMeet")}
                </Button>
                {friend && (
                  <Button variant="secondary" size="sm" full onClick={() => setSelectedFriend(friend)}>
                    <Link2 className="h-4 w-4" />{t("manage")}
                  </Button>
                )}
              </div>
            </Card>
          ) : (
            <ContactFriendLink contact={contact} />
          )}
        </section>

        {(contact.phone || contact.email || contact.notes || contact.birthday || cityName || city.isError && contact.linkedUserId) && (
          <section>
            <SectionTitle>{t("information")}</SectionTitle>
            <Card className="space-y-3">
              {contact.phone && (
                <InfoLine
                  label={t("phone")}
                  value={contact.phone}
                  actions={
                    <>
                      <a
                        aria-label={t("phone")}
                        href={phoneHref!}
                        className="rounded-full p-2 text-brand-600 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-gray-800"
                      >
                        <Phone className="h-5 w-5" />
                      </a>
                      <a
                        aria-label={t("messageShort")}
                        href={smsHref!}
                        className="rounded-full p-2 text-brand-600 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-gray-800"
                      >
                        <MessageCircle className="h-5 w-5" />
                      </a>
                      {!!whatsappDigits && (
                        <a
                          aria-label={t("messageShort")}
                          href={`https://wa.me/${whatsappDigits}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-full p-2 text-brand-600 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-gray-800"
                        >
                          <MessageCircle className="h-5 w-5" />
                        </a>
                      )}
                    </>
                  }
                />
              )}
              {contact.email && (
                <InfoLine
                  label={t("emailLabel")}
                  value={<a href={`mailto:${contact.email}`} className="break-all text-brand-600 dark:text-brand-300">{contact.email}</a>}
                  icon={<Mail className="h-4 w-4" />}
                />
              )}
              {contact.birthday && (
                <InfoLine
                  label={t("birthday")}
                  value={t("bornOn", { date: formatDateLong(parseDay(contact.birthday)) })}
                  icon={<Cake className="h-4 w-4" />}
                />
              )}
              {cityName && <InfoLine label={t("contactCityLabel")} value={t("livesIn", { city: cityName })} icon={<MapPin className="h-4 w-4" />} />}
              {city.isError && contact.linkedUserId && <ErrorCard error={city.error} />}
              {contact.notes && <InfoLine label={t("notes")} value={contact.notes} />}
            </Card>
          </section>
        )}

        <section>
          <SectionTitle>{t("rdvSection")}</SectionTitle>
          {rdvs.isLoading ? (
            <p className="py-3 text-sm text-gray-500">{t("loading")}</p>
          ) : rdvs.isError ? (
            <ErrorCard error={rdvs.error} onRetry={() => void rdvs.refetch()} />
          ) : rdvs.data?.length ? (
            <div className="space-y-3">
              {upcoming.length > 0 && (
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">{t("upcoming")}</p>
                  <Card className="p-0">
                    {upcoming.map((rdv) => (
                      <RdvRow key={rdv.id} rdv={rdv} showStatus={false} showOwner />
                    ))}
                  </Card>
                </div>
              )}
              {past.length > 0 && (
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-500">{t("past")}</p>
                  <Card className="p-0">{past.map((rdv) => <RdvRow key={rdv.id} rdv={rdv} />)}</Card>
                </div>
              )}
            </div>
          ) : <p className="py-2 text-sm text-gray-500">{t("noRdvWithContact")}</p>}
        </section>

        <section>
          <SectionTitle>{t("gallery")}</SectionTitle>
          <PhotoSection contactId={contact.id} canAdd />
        </section>
        <Button full variant="danger" onClick={() => setDeleteOpen(true)}><Trash2 className="h-5 w-5" />{t("deleteContact")}</Button>
      </main>

      <MarkSeenSheet contact={contact} open={markSeenOpen} onClose={() => setMarkSeenOpen(false)} />
      <SnoozeSheet contact={contact} open={snoozeOpen} onClose={() => setSnoozeOpen(false)} />
      <FrequencySheet contact={contact} open={frequencyOpen} onClose={() => setFrequencyOpen(false)} />
      {selectedFriend && <FriendSheet friend={selectedFriend} open onClose={() => setSelectedFriend(null)} />}
      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title={contact.name}>
        <div className="space-y-2">
          <Button variant="secondary" full onClick={() => void toggleMute()}>
            <span className="inline-flex items-center gap-2">
              {muted ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
              {t(muted ? "unmutePerson" : "mutePerson", { name: contact.name })}
            </span>
          </Button>
          <Button variant="secondary" full onClick={() => { setMenuOpen(false); setReportOpen(true); }}>
            <Flag className="h-5 w-5" />{t("reportPerson", { name: contact.name })}
          </Button>
          <Button variant="danger" full onClick={() => { setMenuOpen(false); setBlockOpen(true); }}>
            <Ban className="h-5 w-5" />{t("blockName", { name: contact.name })}
          </Button>
          {mutes.isError && <ErrorCard error={mutes.error} />}
        </div>
      </Sheet>
      <ReportSheet open={reportOpen} onClose={() => setReportOpen(false)} userId={contact.linkedUserId ?? undefined} />
      <ConfirmSheet
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t("deleteContactTitle")}
        message={t("deleteContactMessage")}
        confirmLabel={t("delete")}
        danger
        onConfirm={deleteContact}
      />
      <ConfirmSheet
        open={blockOpen}
        onClose={() => setBlockOpen(false)}
        title={t("blockTitle", { name: contact.name })}
        message={`${t("blockMessage")}\n\n${t("blockContactDeleted", { name: contact.name })}`}
        confirmLabel={t("block")}
        danger
        onConfirm={blockPerson}
      />
    </>
  );
}

function InfoLine({ label, value, icon, actions }: { label: string; value: ReactNode; icon?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      {icon && <span className="mt-0.5 shrink-0 text-brand-600 dark:text-brand-300">{icon}</span>}
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-gray-500 dark:text-gray-400">{label}</span>
        <span className="block break-words text-[15px] leading-relaxed">{value}</span>
      </span>
      {actions && <span className="flex shrink-0 items-center gap-0.5">{actions}</span>}
    </div>
  );
}

function HandIcon() {
  return <Hand className="h-4 w-4" />;
}

