"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { MyAvatarPicker } from "@/components/shared/MyAvatarPicker";
import { UsernameInput, usernameOk, type UsernameState } from "@/components/UsernameInput";
import { PlaceField } from "@/components/maps/PlaceField";
import { Button } from "@/components/ui/Button";
import { Card, SectionTitle } from "@/components/ui/Card";
import { Field, Input, Textarea } from "@/components/ui/Field";
import type { Profile } from "@/lib/domain/people";
import { dayIso } from "@/lib/domain/dates";
import { t } from "@/lib/i18n";

export interface ProfileFormValues {
  display_name: string;
  username?: string;
  birthday: string | null;
  bio: string | null;
  home_city: string | null;
  home_country: string | null;
  home_lat: number | null;
  home_lng: number | null;
}

export function ProfileSection({
  profile,
  busy,
  onSave,
}: {
  profile: Profile;
  busy: boolean;
  onSave(values: ProfileFormValues, event: FormEvent): void;
}) {
  const router = useRouter();
  const [name, setName] = useState(profile.displayName ?? "");
  const [username, setUsername] = useState(profile.username ?? "");
  const [birthday, setBirthday] = useState(profile.birthday ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [city, setCity] = useState(profile.homeCity ?? "");
  const [country, setCountry] = useState(profile.homeCountry);
  const [homeLat, setHomeLat] = useState(profile.homeLat);
  const [homeLng, setHomeLng] = useState(profile.homeLng);
  const [usernameState, setUsernameState] = useState<UsernameState>("empty");

  const submit = (event: FormEvent) => onSave({
    display_name: name.trim(),
    ...(profile.username === null ? { username: username.trim() } : {}),
    birthday: birthday || null,
    bio: bio.trim() || null,
    home_city: city.trim() || null,
    home_country: city.trim() ? country : null,
    home_lat: city.trim() ? homeLat : null,
    home_lng: city.trim() ? homeLng : null,
  }, event);

  return (
    <section>
      <SectionTitle>{t("profile")}</SectionTitle>
      <Card className="space-y-4">
        <MyAvatarPicker />
        <form className="space-y-3" onSubmit={submit}>
          <Field label={t("displayName")} hint={t("yourFirstName")} required>
            <Input value={name} onChange={(event) => setName(event.target.value)} maxLength={60} required />
          </Field>
          {profile.username === null ? (
            <UsernameInput value={username} onChange={setUsername} onState={setUsernameState} required />
          ) : (
            <Field label={t("usernameLabel")} hint={t("usernameFixed")}>
              <Input value={`@${profile.username}`} readOnly />
            </Field>
          )}
          <Field label={t("birthDate")} hint={t("birthDateFriendsHint")}>
            <Input
              type="date"
              value={birthday}
              max={dayIso(new Date())}
              onChange={(event) => setBirthday(event.target.value)}
            />
          </Field>
          <Field label={t("cityLabel")} hint={t("cityHelp")}>
            <PlaceField
              value={city}
              onChange={setCity}
              lat={homeLat}
              lng={homeLng}
              citiesOnly
              onPlace={(place) => {
                setHomeLat(place?.lat ?? null);
                setHomeLng(place?.lng ?? null);
                setCountry(place?.country ?? null);
                if (place?.city) setCity(place.city);
              }}
              hint={t("cityHint")}
            />
          </Field>
          <Field label={t("bioLabel")}>
            <Textarea value={bio} onChange={(event) => setBio(event.target.value)} maxLength={300} placeholder={t("bioHint")} />
          </Field>
          <Button
            full
            loading={busy}
            type="submit"
            disabled={!name.trim() || (profile.username === null && !usernameOk(usernameState))}
          >
            {t("save")}
          </Button>
        </form>
        {profile.username && (
          <Button full variant="secondary" onClick={() => router.push(`/u/${profile.username}`)}>
            {t("publicProfileTitle")} · {t("publicProfileRowSub")}
          </Button>
        )}
        <Field label={t("timezone")} hint={t("timezoneHint")}>
          <Input value={profile.timezone} readOnly />
        </Field>
      </Card>
    </section>
  );
}
