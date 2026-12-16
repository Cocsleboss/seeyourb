"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarDays, Check, Copy, MapPin, MoreHorizontal, UserPlus, UsersRound } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card, RowList, SectionTitle } from "@/components/ui/Card";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorCard } from "@/components/ui/Feedback";
import { Sheet } from "@/components/ui/Sheet";
import { Page, TopBar } from "@/components/ui/TopBar";
import { useBlockUser, useMuteUser, useMutes, useRemoveFriend, useRespondFriendRequest, useSendFriendRequest, useUnmuteUser, useUserProfile } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { errorMessage } from "@/lib/errors";
import { profileLink } from "@/lib/links";
import { formatDate, formatTime } from "@/lib/domain/dates";
import type { ReportReason } from "@/lib/domain/common";
import { profileEventDisplayTitle, profileEventPath, userProfileCityLabel } from "@/lib/domain/models";
import { t } from "@/lib/i18n";
import { useSession } from "@/lib/session";
import { useToast } from "@/components/ui/Toast";

const reasons: ReportReason[] = ["spam", "harassment", "inappropriate", "fake_profile", "other"];
function reasonLabel(reason: ReportReason): string {
  switch (reason) {
    case "spam": return t("reasonSpam");
    case "harassment": return t("reasonHarassment");
    case "inappropriate": return t("reasonInappropriate");
    case "fake_profile": return t("reasonFakeProfile");
    case "other": return t("reasonOther");
  }
}

export function UserProfile() {
  const params = useParams<{ username: string }>();
  const username = decodeURIComponent(params.username ?? "");
  const query = useUserProfile(username);
  const mutes = useMutes();
  const session = useSession();
  const router = useRouter();
  const toast = useToast();
  const profile = query.data;
  const [menu, setMenu] = useState(false);
  const [confirmBlock, setConfirmBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const sendRequest = useSendFriendRequest();
  const respondRequest = useRespondFriendRequest();
  const removeFriend = useRemoveFriend();
  const muteUser = useMuteUser();
  const unmuteUser = useUnmuteUser();
  const blockUser = useBlockUser();
  const isMuted = profile ? (mutes.data ?? []).some((item) => item.targetUser === profile.userId) : false;

  const run = async (action: () => Promise<unknown>, success?: string): Promise<boolean> => {
    setBusy(true);
    try { await action(); if (success) toast.success(success); return true; }
    catch (error) { toast.error(errorMessage(error)); return false; }
    finally { setBusy(false); }
  };
  const share = async () => {
    if (!profile) return;
    const text = profile.publicProfile ? `${profile.displayName} · ${profileLink(profile.username)}` : `@${profile.username}`;
    try {
      if (navigator.share && profile.publicProfile) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast.success(t("copied"));
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try { await navigator.clipboard.writeText(text); toast.success(t("copied")); }
      catch (copyError) { toast.error(errorMessage(copyError)); }
    }
  };
  const addFriend = async () => {
    if (!profile) return;
    await run(async () => { await sendRequest.mutateAsync({ username: profile.username }); }, t("requestSentTo", { name: profile.displayName }));
  };
  const acceptRequest = async () => {
    if (!profile?.friendshipId) return;
    await run(() => respondRequest.mutateAsync({ friendshipId: profile.friendshipId!, accept: true }), t("nowFriendsWith", { name: profile.displayName }));
  };
  const wave = async () => {
    if (!profile) return;
    await run(() => api.sendWave(profile.userId), t("wantToMeetSent", { name: profile.displayName }));
  };
  const report = async (reason: ReportReason) => {
    if (!profile) return;
    if (await run(() => api.report(reason, { userId: profile.userId }), t("reportSent"))) setMenu(false);
  };
  const block = async () => {
    if (!profile) return;
    if (await run(() => blockUser.mutateAsync(profile.userId), t("blocked", { name: profile.displayName }))) {
      setConfirmBlock(false);
      router.push("/");
    }
  };
  const toggleMute = async () => {
    if (!profile) return;
    if (await run(
      () => isMuted ? unmuteUser.mutateAsync(profile.userId) : muteUser.mutateAsync(profile.userId),
      isMuted ? t("personUnmuted", { name: profile.displayName }) : t("personMuted", { name: profile.displayName }),
    )) setMenu(false);
  };

  return <>
    <TopBar title={profile?.displayName ?? t("userProfileTitle")} back helpTips={["profileAddFriend"]} right={profile && profile.userId !== session.user?.id ? <button type="button" aria-label={t("moreActions")} onClick={() => setMenu(true)} className="rounded-full p-2 text-gray-600 dark:text-gray-300"><MoreHorizontal className="h-5 w-5" /></button> : null} />
    <Page>
      {query.isError && !profile ? <ErrorCard error={query.error} onRetry={() => void query.refetch()} /> : query.isLoading ? <Card className="h-56 animate-pulse" /> : !profile ? <EmptyState title={t("profileNotFound")} description={t("profileNotFoundMessage")} /> : <>
        <div className="flex flex-col items-center text-center">
          <Avatar name={profile.displayName} userId={profile.userId} size={100} />
          <h1 className="mt-3 text-2xl font-extrabold text-gray-900 dark:text-gray-100">{profile.displayName}</h1>
          <p className="text-sm text-gray-500">@{profile.username}</p>
          {(profile.city || profile.relation === "friends" || profile.mutualFriends > 0) && <div className="mt-3 flex flex-wrap justify-center gap-2">
            {profile.city && <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs dark:bg-gray-800"><MapPin className="h-3 w-3" />{t("livesIn", { city: userProfileCityLabel(profile) ?? profile.city })}</span>}
            {profile.relation === "friends" && <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1 text-xs text-brand-700 dark:bg-brand-950 dark:text-brand-300"><UsersRound className="h-3 w-3" />{t("alreadyFriends")}</span>}
            {profile.mutualFriends > 0 && <span className="rounded-full bg-gray-100 px-3 py-1 text-xs dark:bg-gray-800">{t("mutualFriends", { n: profile.mutualFriends })}</span>}
          </div>}
          {profile.bio && <p className="mt-4 whitespace-pre-wrap text-[15px] leading-relaxed text-gray-700 dark:text-gray-300">{profile.bio}</p>}
          {profile.relation === "self" && <Card className="mt-4 w-full text-sm">{t("thisIsYou")}</Card>}
        </div>

        <div className="mt-5 space-y-2">
          {profile.relation === "self" ? <Button full size="lg" onClick={() => void share()}><Copy className="h-4 w-4" />{profile.publicProfile ? t("shareMyProfile") : t("copyMyUsername", { username: profile.username })}</Button> : <>
            {profile.relation === "none" && <Button full size="lg" loading={busy} onClick={() => void addFriend()}><UserPlus className="h-4 w-4" />{t("addAsFriend")}</Button>}
            {profile.relation === "sent" && <Button full variant="secondary" disabled>{t("requestSentButton")}</Button>}
            {profile.relation === "received" && <Button full size="lg" loading={busy} onClick={() => void acceptRequest()}><Check className="h-4 w-4" />{t("acceptRequest")}</Button>}
            {profile.relation === "friends" && <Button full size="lg" loading={busy} onClick={() => void wave()}>{t("wantToMeet")}</Button>}
            {profile.relation === "sent" && profile.friendshipId && <Button full variant="ghost" loading={busy} onClick={() => void run(() => removeFriend.mutateAsync(profile.friendshipId!), t("requestCancelled"))}>{t("cancelRequest")}</Button>}
            {profile.contactId && <Button full variant="secondary" onClick={() => router.push(`/contacts/${profile.contactId}`)}>{t("seeContactCard")}</Button>}
            {!profile.contactId && profile.relation === "friends" && <Button full variant="secondary" onClick={() => router.push(`/contacts/new?name=${encodeURIComponent(profile.displayName)}&linkedUserId=${encodeURIComponent(profile.userId)}`)}>{t("addToMyContacts")}</Button>}
          </>}
          {profile.relation === "self" && <Button full variant="secondary" onClick={() => router.push("/settings/public-profile")}>{t("editMyProfile")}</Button>}
        </div>

        <section className="mt-6">
          <SectionTitle>{t("theirEvents")}</SectionTitle>
          {profile.events.length === 0 ? <p className="text-sm text-gray-500">{t("noVisibleEvents")}</p> : <Card className="p-0"><RowList>{profile.events.map((event) => <Link key={event.id} href={profileEventPath(event)} className="flex items-center gap-3 px-4 py-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700 dark:bg-gray-800 dark:text-brand-300"><CalendarDays className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1"><strong className="block truncate">{profileEventDisplayTitle(event)}</strong><span className="block truncate text-xs text-gray-500">{event.slotsOpen ? t("dateToChoose") : `${formatDate(event.startsAt)} · ${formatTime(event.startsAt)}`}{event.location ? ` · ${event.location}` : ""}</span></span>
            <span className="text-xs text-gray-500">{event.isOrganizer ? t("roleOrganizer") : t("roleGoing")}</span>
          </Link>)}</RowList></Card>}
        </section>
      </>}
    </Page>
    <Sheet open={menu} onClose={() => setMenu(false)} title={t("moreActions")}>
      {profile && <>
        <Button full variant="secondary" onClick={() => void toggleMute()}>{isMuted ? t("unmute") : t("mutePerson", { name: profile.displayName })}</Button>
        <Button full variant="danger" className="mt-2" onClick={() => setConfirmBlock(true)}>{t("block")}</Button>
        <p className="mt-4 text-sm font-semibold text-gray-700 dark:text-gray-200">{t("report")}</p>
        {reasons.map((reason) => <button key={reason} type="button" onClick={() => void report(reason)} className="block min-h-11 w-full text-left text-sm text-gray-600 dark:text-gray-300">{reasonLabel(reason)}</button>)}
      </>}
    </Sheet>
    <ConfirmSheet open={confirmBlock} onClose={() => setConfirmBlock(false)} title={profile ? t("blockTitle", { name: profile.displayName }) : t("block")} message={t("blockMessage")} confirmLabel={t("block")} danger onConfirm={block} />
  </>;
}
