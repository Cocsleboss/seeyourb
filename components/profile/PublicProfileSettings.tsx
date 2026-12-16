"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, Globe2, Image, MapPin, Quote, UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, SectionTitle } from "@/components/ui/Card";
import { InfoBox } from "@/components/ui/Feedback";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { Toggle } from "@/components/ui/Field";
import { Page, TopBar } from "@/components/ui/TopBar";
import { usePlannedRdv, useUpdateProfile } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { features } from "@/lib/config";
import type { PublicField, Rendezvous } from "@/lib/domain/models";
import { rdvDisplayTitle, rdvVisibility } from "@/lib/domain/models";
import { profileLink } from "@/lib/links";
import { capitalize } from "@/lib/domain/text";
import { formatDateLong, formatTime } from "@/lib/domain/dates";
import { useSession } from "@/lib/session";
import { useToast } from "@/components/ui/Toast";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";

const publicFields: Array<[PublicField, string, typeof Image]> = [
  ["avatar", "avatar", Image],
  ["name", "name", UserRound],
  ["city", "city", MapPin],
  ["bio", "bio", Quote],
];

export function PublicProfileSettings() {
  const router = useRouter();
  const { profile, setProfile } = useSession();
  const update = useUpdateProfile();
  const toast = useToast();
  const client = useQueryClient();
  const planned = usePlannedRdv();
  const labels: Record<PublicField, string> = {
    avatar: t("publicFieldAvatar"),
    name: t("publicFieldName"),
    city: t("publicFieldCity"),
    bio: t("publicFieldBio"),
  };
  const events = useMemo(() => (planned.data ?? []).filter((rdv) => rdv.eventId && rdvVisibility(rdv) === "public" && rdv.status === "planifie" && (rdv.rsvp === null || rdv.rsvp === "accepted")).sort((a, b) => a.appointmentAt.getTime() - b.appointmentAt.getTime()), [planned.data]);
  const showEvent = useMutation({
    mutationFn: ({ rdv, show }: { rdv: Rendezvous; show: boolean }) => api.setShowOnProfile(rdv.id, show),
    onSuccess: () => client.invalidateQueries({ queryKey: ["seeu", "planned-rdv"] }),
  });

  if (!profile || !profile.username) return <><TopBar title={t("publicProfileTitle")} back /><Page><Card className="h-48 animate-pulse" /></Page></>;
  const username = profile.username;
  const save = async (patch: Record<string, unknown>) => {
    try { setProfile(await update.mutateAsync(patch)); }
    catch (error) { toast.error(errorMessage(error)); }
  };
  const toggleField = (field: PublicField, enabled: boolean) => {
    const next = new Set(profile.publicFields);
    if (enabled) next.add(field); else next.delete(field);
    void save({ public_fields: [...next] });
  };
  const share = async () => {
    const url = profileLink(username);
    try {
      if (navigator.share && profile.publicProfile) await navigator.share({ url });
      else { await navigator.clipboard.writeText(profile.publicProfile ? url : `@${username}`); toast.success(t("copied")); }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      try { await navigator.clipboard.writeText(url); toast.success(t("copied")); }
      catch (copyError) { toast.error(errorMessage(copyError)); }
    }
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(profileLink(username));
      toast.success(t("copied"));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return <>
    <TopBar title={t("publicProfileTitle")} back helpTips={["settingsShare", "settingsPublic", "publicToggle"]} />
    <Page className="space-y-4">
      <Card className="space-y-3">
        <ToggleRow title={t("publicProfileToggle")} subtitle={t("publicProfileToggleSub")} value={profile.publicProfile} onChange={(value) => void save({ public_profile: value })} />
        {!profile.publicProfile && <InfoBox>{t("publicProfileOffInfo")} @{profile.username}</InfoBox>}
        {!profile.publicProfile && <Button size="sm" variant="secondary" onClick={() => void share()}>{t("copyMyUsername", { username: profile.username })}</Button>}
        <hr className="border-gray-100 dark:border-gray-800" />
        <h2 className="font-semibold">{t("publicFieldsTitle")}</h2>
        {publicFields.map(([field, , Icon]) => <div key={field} className={`flex items-center gap-3 ${profile.publicProfile ? "" : "opacity-50"}`}>
          <Icon className="h-5 w-5 text-gray-500" /><span className="flex-1 text-sm">{labels[field]}</span>
          <Toggle checked={profile.publicFields.has(field)} onChange={(value) => toggleField(field, value)} disabled={!profile.publicProfile} label={labels[field]} />
        </div>)}
        <p className="text-xs leading-relaxed text-gray-500">{t("publicFieldsHelp")}</p>
      </Card>

      {profile.publicProfile && <Card className="space-y-3">
        <div className="flex items-start gap-3">
          <Globe2 className="mt-0.5 h-5 w-5 text-brand-600" />
          <div className="min-w-0 flex-1">
            <h2 className="font-semibold">{t("myProfileLink")}</h2>
            <p className="break-all text-sm text-gray-500">{`@@`}</p>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">{t("myProfileLinkHelp")}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button full variant="secondary" onClick={() => void share()}>{t("share")}</Button>
          <Button full variant="ghost" onClick={() => void copyLink()}>{t("copy")}</Button>
        </div>
      </Card>}
      <Button full variant="ghost" onClick={() => router.push(`/u/${profile.username}`)}><Eye className="h-4 w-4" />{t("previewMyProfile")}</Button>

      {features.publicEvents && <section className="space-y-3">
        <SectionTitle>{t("publicEventsTitle")}</SectionTitle>
        <Card className="space-y-3">
          <SegmentedControl options={[
            { value: "none", label: t("publicEventsNone") },
            { value: "selected", label: t("publicEventsSelected") },
            { value: "all", label: t("publicEventsAll") },
          ]} value={profile.publicEvents} onChange={(value) => void save({ public_events: value })} />
          <p className="text-xs text-gray-500">{t("publicEventsHelp")}</p>
          {profile.publicEvents === "selected" && <>
            <h3 className="font-semibold">{t("publicEventsPick")}</h3>
            {planned.isError ? <p className="text-sm text-red-600">{errorMessage(planned.error)}</p> : events.length === 0 ? <p className="text-sm text-gray-500">{t("noPublicEventsYet")}</p> : events.map((rdv) => <div key={rdv.id} className="flex items-center gap-3 border-t border-gray-100 py-2 dark:border-gray-800"><span className="min-w-0 flex-1"><strong className="block truncate text-sm">{rdvDisplayTitle(rdv)}</strong><span className="text-xs text-gray-500">{capitalize(formatDateLong(rdv.appointmentAt))}</span></span><Toggle checked={rdv.showOnProfile} onChange={(show) => showEvent.mutate({ rdv, show })} disabled={showEvent.isPending} label={rdvDisplayTitle(rdv)} /></div>)}
          </>}
        </Card>
      </section>}

      <section className="space-y-3">
        <SectionTitle>{t("inAppVisibilityTitle")}</SectionTitle>
        <Card className="space-y-3">
          <ToggleRow title={t("friendsSeeCity")} subtitle={t("friendsSeeCitySub")} value={profile.friendsSeeCity} onChange={(value) => void save({ friends_see_city: value })} />
          <p className="text-xs text-gray-500">{t("inAppVisibilityHelp")}</p>
        </Card>
      </section>
    </Page>
  </>;
}

function ToggleRow({ title, subtitle, value, onChange }: { title: string; subtitle: string; value: boolean; onChange(value: boolean): void }) {
  return <div className="flex items-center gap-3"><span className="flex-1"><strong className="block text-sm">{title}</strong><span className="text-xs text-gray-500">{subtitle}</span></span><Toggle checked={value} onChange={onChange} label={title} /></div>;
}
