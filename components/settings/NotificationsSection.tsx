"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, SectionTitle } from "@/components/ui/Card";
import { ErrorCard } from "@/components/ui/Feedback";
import { Field, Select, Toggle } from "@/components/ui/Field";
import { useNotifications } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { errorMessage } from "@/lib/errors";
import { formatDate, formatTime } from "@/lib/domain/dates";
import { type Profile } from "@/lib/domain/people";
import { disablePush, enablePush, isIos, isStandalone, pushState, type PushState } from "@/lib/push";
import { t } from "@/lib/i18n";
import { useToast } from "@/components/ui/Toast";

function notificationLabel(kind: string): string {
  switch (kind) {
    case "due_digest": return t("kindDueDigest");
    case "birthday": return t("kindBirthday");
    case "rdv_reminder": return t("kindRdvReminder");
    case "rdv_followup": return t("kindRdvFollowup");
    case "friend_request": return t("kindFriendRequest");
    case "friend_accept": return t("kindFriendAccept");
    case "rdv_invite": return t("kindRdvInvite");
    case "rdv_response": return t("kindRdvResponse");
    case "rdv_change": return t("kindRdvChange");
    case "wave": return t("kindWave");
    case "test": return t("kindTest");
    case "event_new": return t("kindEventNew");
    case "event_join": return t("kindEventJoin");
    case "event_message": return t("kindEventMessage");
    case "event_announcement": return t("kindEventAnnouncement");
    case "travel_nearby": return t("kindTravelNearby");
    default: return t("notifications");
  }
}

export function NotificationsSection({
  profile,
  onPreference,
}: {
  profile: Profile;
  onPreference(field: string, value: boolean | number): void;
}) {
  const toast = useToast();
  const notifications = useNotifications();
  const [push, setPush] = useState<PushState | null>(null);
  const [testBusy, setTestBusy] = useState(false);

  useEffect(() => {
    setPush(isIos() && !isStandalone() ? "needsInstall" : pushState());
  }, []);

  const pushStatus = push === "needsInstall"
    ? t("webPushNeedsInstall")
    : push === "unsupported"
      ? t("pushUnsupported")
      : push === "denied"
        ? t("webPushBlocked")
        : push === "granted"
          ? t("pushOnDevice")
          : t("pushOffDevice");

  const togglePush = async () => {
    try {
      const state = push === "granted" ? await disablePush() : await enablePush();
      setPush(state);
      if (state === "granted") toast.success(t("pushEnabledDevice"));
      else if (push === "granted") toast.info(t("pushDisabledDevice"));
      else if (state === "denied") toast.error(t("webPushBlocked"));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const sendTest = async () => {
    setTestBusy(true);
    try {
      await api.sendTestNotification();
      toast.success(t("testSent"));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setTestBusy(false);
    }
  };

  return (
    <section>
      <SectionTitle>{t("notifications")}</SectionTitle>
      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-gray-500">{push === "granted" ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}</span>
          <span className="flex-1 text-sm">{pushStatus}</span>
          {push !== null && push !== "unsupported" && push !== "needsInstall" && push !== "denied" && (
            <Button size="sm" variant={push === "granted" ? "secondary" : "primary"} onClick={() => void togglePush()}>
              {t(push === "granted" ? "disable" : "enable")}
            </Button>
          )}
        </div>
        {push === "needsInstall" && (
          <div className="rounded-xl bg-brand-50 p-3 text-sm text-brand-900 dark:bg-brand-950/40 dark:text-brand-100">
            {t("webPushNeedsInstall")}
          </div>
        )}
        <ToggleRow
          title={t("pushReminders")}
          subtitle={t("pushRemindersSub")}
          value={profile.notifyPush}
          onChange={(value) => onPreference("notify_push", value)}
        />
        <ToggleRow
          title={t("emailReminders")}
          subtitle={t("emailRemindersSub")}
          value={profile.notifyEmail}
          onChange={(value) => onPreference("notify_email", value)}
        />
        <ToggleRow
          title={t("notifyTravel")}
          subtitle={t("notifyTravelSub")}
          value={profile.notifyTravel}
          onChange={(value) => onPreference("notify_travel", value)}
        />
        <Field label={t("dailyHour")} hint={t("dailyHourHint")}>
          <Select value={profile.dailyHour} onChange={(event) => onPreference("daily_hour", Number(event.target.value))}>
            {Array.from({ length: 24 }, (_, hour) => (
              <option key={hour} value={hour}>{formatTime(new Date(2000, 0, 1, hour))}</option>
            ))}
          </Select>
        </Field>
        <Field label={t("notifyLead")}>
          <Select value={profile.dueLeadDays} onChange={(event) => onPreference("due_lead_days", Number(event.target.value))}>
            {[
              [0, t("leadSameDay")],
              [1, t("leadDays", { n: 1 })],
              [3, t("leadDays", { n: 3 })],
              [7, t("leadWeeks", { n: 1 })],
              [14, t("leadWeeks", { n: 2 })],
            ].map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        </Field>
        <Field label={t("rdvReminderLead")}>
          <Select value={profile.rdvReminderMinutes} onChange={(event) => onPreference("rdv_reminder_minutes", Number(event.target.value))}>
            {[
              [15, t("leadMinutes", { n: 15 })],
              [30, t("leadMinutes", { n: 30 })],
              [60, t("leadHours", { n: 1 })],
              [120, t("leadHours", { n: 2 })],
              [1440, t("leadEve")],
            ].map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        </Field>
        <Button full variant="secondary" loading={testBusy} onClick={() => void sendTest()}>{t("sendTestNotification")}</Button>
        <div>
          <h3 className="mb-2 font-semibold">{t("lastNotifications")}</h3>
          {notifications.isError ? (
            <ErrorCard error={notifications.error} onRetry={() => void notifications.refetch()} />
          ) : notifications.isLoading ? (
            <div className="h-20 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
          ) : (notifications.data ?? []).length === 0 ? (
            <p className="text-sm text-gray-500">{t("noNotificationsYet")}</p>
          ) : (notifications.data ?? []).map((item) => (
            <div key={item.id} className="border-t border-gray-100 py-2 dark:border-gray-800">
              <strong className="block text-sm">{item.title}</strong>
              {item.body && <p className="text-sm text-gray-500">{item.body}</p>}
              <p className="text-xs text-gray-400">
                {notificationLabel(item.kind)} · {
                  item.channel === "push"
                    ? t("pushReminders")
                    : item.channel === "email"
                      ? t("emailReminders")
                      : t("channelNone")
                } · {formatDate(item.createdAt)} {formatTime(item.createdAt)}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </section>
  );
}

function ToggleRow({ title, subtitle, value, onChange }: { title: string; subtitle: string; value: boolean; onChange(value: boolean): void }) {
  return (
    <div className="flex items-center gap-3">
      <span className="min-w-0 flex-1">
        <strong className="block text-sm">{title}</strong>
        <span className="text-xs text-gray-500">{subtitle}</span>
      </span>
      <Toggle checked={value} onChange={onChange} label={title} />
    </div>
  );
}
