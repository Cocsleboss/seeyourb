"use client";

import { BellOff, UserRound, UserX } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorCard } from "@/components/ui/Feedback";
import { Page, TopBar } from "@/components/ui/TopBar";
import { useBlocked, useMutes, useUnmuteUser } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { errorMessage } from "@/lib/errors";
import { formatDate } from "@/lib/domain/dates";
import { t } from "@/lib/i18n";
import { useToast } from "@/components/ui/Toast";

export function ModerationScreen() {
  const mutes = useMutes();
  const blocked = useBlocked();
  const client = useQueryClient();
  const toast = useToast();
  const unmuteUser = useUnmuteUser();
  const unmuteEvent = useMutation({ mutationFn: (id: string) => api.deleteMute(id), onSuccess: () => client.invalidateQueries({ queryKey: ["seeu", "mutes"] }) });
  const unblock = useMutation({
    mutationFn: (userId: string) => api.unblockUser(userId),
    onSuccess: () => client.invalidateQueries({ queryKey: ["seeu", "blocked"] }),
  });
  const run = async (action: () => Promise<unknown>, message: string) => {
    try { await action(); toast.success(message); }
    catch (error) { toast.error(errorMessage(error)); }
  };
  return <>
    <TopBar title={t("moderationTitle")} back />
    <Page className="space-y-4">
      <p className="text-sm leading-relaxed text-gray-500">{t("moderationIntro")}</p>
      <section>
        <h2 className="mb-2 text-base font-semibold">{t("mutedPeopleAndEvents")}</h2>
        {mutes.isError ? <ErrorCard error={mutes.error} onRetry={() => void mutes.refetch()} /> : mutes.isLoading ? <Card className="h-24 animate-pulse" /> : (mutes.data ?? []).length === 0 ? <p className="text-sm text-gray-500">{t("nothingMuted")}</p> : <Card className="space-y-1">
          {(mutes.data ?? []).map((mute) => {
            const person = mute.targetUser !== null;
            return <div key={mute.id} className="flex items-center gap-3 border-b border-gray-100 py-2 last:border-0 dark:border-gray-800">
              {person ? <Avatar name={mute.userName ?? "?"} userId={mute.targetUser ?? undefined} size={40} /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-gray-100 text-gray-500 dark:bg-gray-800"><BellOff className="h-5 w-5" /></span>}
              <span className="min-w-0 flex-1"><strong className="block truncate text-sm">{person ? mute.userName ?? "?" : mute.eventTitle ?? t("rdvGeneric")}</strong><span className="block truncate text-xs text-gray-500">{person ? [mute.username ? `@${mute.username}` : null, t("eventsMuted")].filter(Boolean).join(" · ") : mute.eventAt ? formatDate(mute.eventAt) : ""}</span></span>
              <Button size="sm" variant="secondary" loading={person ? unmuteUser.isPending : unmuteEvent.isPending} onClick={() => void run(() => person ? unmuteUser.mutateAsync(mute.targetUser!) : unmuteEvent.mutateAsync(mute.id), person ? t("personUnmuted", { name: mute.userName ?? "" }) : t("eventUnmuted"))}>{t("unmute")}</Button>
            </div>;
          })}
        </Card>}
      </section>
      <section>
        <h2 className="mb-2 text-base font-semibold">{t("blockedPeople")}</h2>
        {blocked.isError ? <ErrorCard error={blocked.error} onRetry={() => void blocked.refetch()} /> : blocked.isLoading ? <Card className="h-20 animate-pulse" /> : (blocked.data ?? []).length === 0 ? <p className="text-sm text-gray-500">{t("nobodyBlocked")}</p> : <Card className="space-y-1">
          {(blocked.data ?? []).map((user) => <div key={user.userId} className="flex items-center gap-3 border-b border-gray-100 py-2 last:border-0 dark:border-gray-800">
            <Avatar name={user.name} userId={user.userId} size={40} />
            <span className="min-w-0 flex-1"><strong className="block truncate text-sm">{user.name}</strong>{user.username && <span className="text-xs text-gray-500">@{user.username}</span>}</span>
            <Button size="sm" variant="secondary" loading={unblock.isPending} onClick={() => void run(() => unblock.mutateAsync(user.userId), t("unblocked", { name: user.name }))}>{t("unblock")}</Button>
          </div>)}
        </Card>}
      </section>
      <p className="text-sm text-gray-500">{t("unblockHint")}</p>
    </Page>
  </>;
}
