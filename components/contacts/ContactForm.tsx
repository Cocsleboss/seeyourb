"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Camera, HeartHandshake, MapPin, X } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorCard, InfoBox } from "@/components/ui/Feedback";
import { DateField } from "@/components/ui/Forms";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { CategoryPicker, FrequencyPicker } from "@/components/ui/Pickers";
import { Spinner } from "@/components/ui/Spinner";
import { TopBar } from "@/components/ui/TopBar";
import { useToast } from "@/components/ui/Toast";
import { LinkFriendField, type FriendLinkChoice } from "@/components/friends/LinkFriendField";
import { PlaceField } from "@/components/maps";
import { useContactActions } from "@/components/contacts/hooks";
import { clearContactPrefill, takeContactPrefill, type ContactPrefill } from "@/components/contacts/prefill";
import { useContact, useContacts, useFriendCity } from "@/lib/data/queries";
import { AppError, errorMessage } from "@/lib/errors";
import { addFrequency, dayIso, formatDateLong, frequencyLabel, today } from "@/lib/domain/dates";
import type { Contact, ContactInput, FrequencyUnit } from "@/lib/domain/models";
import { isValidEmail } from "@/lib/domain/text";
import { t } from "@/lib/i18n";

export function ContactForm({ edit = false }: { edit?: boolean }) {
  const params = useParams<{ id: string }>();
  const contactId = edit ? params.id : "";
  const contactQuery = useContact(contactId);
  const [prefill] = useState<ContactPrefill | null>(() => edit ? null : takeContactPrefill());

  useEffect(() => {
    if (!edit) clearContactPrefill();
  }, [edit]);

  if (edit && contactQuery.isError) {
    return (
      <>
        <TopBar title={t("editContact")} back />
        <main className="mx-auto max-w-2xl p-4">
          <ErrorCard error={contactQuery.error} onRetry={() => void contactQuery.refetch()} />
        </main>
      </>
    );
  }
  if (edit && contactQuery.isLoading) {
    return (
      <>
        <TopBar title={t("editContact")} back />
        <div className="p-8"><Spinner /></div>
      </>
    );
  }
  const contact = edit ? contactQuery.data : null;
  if (edit && !contact) {
    return (
      <>
        <TopBar title={t("contactNotFound")} back />
        <main className="mx-auto max-w-2xl p-4">
          <ErrorCard error={new AppError(t("contactNotFound"))} />
        </main>
      </>
    );
  }

  return <ContactFormFields key={contact?.id ?? "new"} existing={contact ?? null} prefill={prefill} />;
}

function ContactFormFields({ existing, prefill }: { existing: Contact | null; prefill: ContactPrefill | null }) {
  const router = useRouter();
  const contactsQuery = useContacts();
  const toast = useToast();
  const { save } = useContactActions();
  const [name, setName] = useState(existing?.name ?? prefill?.name ?? "");
  const [phone, setPhone] = useState(existing?.phone ?? "");
  const [email, setEmail] = useState(existing?.email ?? prefill?.email ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [city, setCity] = useState(existing?.city ?? prefill?.city ?? "");
  const [country, setCountry] = useState<string | null>(existing?.country ?? prefill?.country ?? null);
  const [lat, setLat] = useState<number | null>(existing?.lat ?? null);
  const [lng, setLng] = useState<number | null>(existing?.lng ?? null);
  const [categories, setCategories] = useState<string[]>(existing?.categories ?? prefill?.categories ?? []);
  const [lastMeeting, setLastMeeting] = useState(existing?.lastMeetingDate ?? "");
  const [frequencyValue, setFrequencyValue] = useState(existing?.frequencyValue ?? prefill?.frequencyValue ?? 1);
  const [frequencyUnit, setFrequencyUnit] = useState<FrequencyUnit>(existing?.frequencyUnit ?? prefill?.frequencyUnit ?? "never");
  const [birthday, setBirthday] = useState(existing?.birthday ?? prefill?.birthday ?? "");
  const [link, setLink] = useState<FriendLinkChoice | null>(null);
  const [photo, setPhoto] = useState<File | null | undefined>(undefined);
  const [submitted, setSubmitted] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const photoInput = useRef<HTMLInputElement>(null);
  const friendCity = useFriendCity(existing?.linkedUserId ?? prefill?.linkedUserId ?? "");
  useEffect(() => {
    if (!photo) {
      setPhotoUrl(null);
      return;
    }
    const url = URL.createObjectURL(photo);
    setPhotoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const nameError = name.trim() ? null : t("nameRequired");
  const emailError = email.trim() && !isValidEmail(email) ? t("errInvalidEmail") : null;
  const frequencyError = Number.isInteger(frequencyValue) && frequencyValue >= 1 ? null : t("frequencyMin");
  const start = lastMeeting || existing?.addedOn
    ? new Date(`${lastMeeting || existing?.addedOn}T12:00:00`)
    : today();
  const nextDue = addFrequency(start, frequencyValue > 0 ? frequencyValue : 1, frequencyUnit);
  const linkedUserId = existing?.linkedUserId ?? prefill?.linkedUserId ?? (link?.isFriend ? link.userId : null);
  const displayPhoto = photo === null ? null : photoUrl ?? existing?.photoPath ?? null;

  const submit = async () => {
    setSubmitted(true);
    if (nameError || emailError || frequencyError) return;
    const input: ContactInput = {
      name: name.trim(),
      phone,
      email: email.trim().toLowerCase(),
      notes,
      city,
      country: city.trim() ? country : null,
      lat: city.trim() ? lat : null,
      lng: city.trim() ? lng : null,
      categories,
      birthday: birthday || null,
      lastMeetingDate: lastMeeting || null,
      frequencyValue,
      frequencyUnit,
      linkedUserId,
    };
    try {
      const result = await save.mutateAsync({
        existing,
        input,
        ...(photo === undefined ? {} : { photo }),
        friendRequest: !existing && link && !link.isFriend && link.username ? { username: link.username } : null,
      });
      if (result.followupError !== undefined) {
        toast.error(errorMessage(result.followupError));
        router.replace(`/contacts/${result.contact.id}`);
        return;
      }
      toast.success(t(existing ? "contactUpdated" : "contactAdded"));
      if (existing) router.back();
      else router.replace(`/contacts/${result.contact.id}`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <>
      <TopBar title={t(existing ? "editContact" : "newContact")} back helpTips={["contactFormLastSeen", "contactFormFrequency"]} />
      <main className="mx-auto max-w-2xl px-4 pb-28 pt-4">
        <div className="space-y-5">
          {!existing && prefill?.linkedUserId && (
            <InfoBox>
              <div className="flex items-start gap-2">
                <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0" />
                <span>{t("contactFromFriendBanner", { name: `${prefill.name ?? ""}${prefill.linkedUsername ? ` (@${prefill.linkedUsername})` : ""}` })}</span>
              </div>
            </InfoBox>
          )}
          {contactsQuery.isError && (
            <ErrorCard error={contactsQuery.error} onRetry={() => void contactsQuery.refetch()} />
          )}
          <div className="flex items-center gap-4">
            <Avatar
              name={name || "?"}
              src={displayPhoto && photoUrl ? photoUrl : null}
              path={displayPhoto && !photoUrl ? displayPhoto : null}
              userId={linkedUserId}
              size={76}
            />
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => photoInput.current?.click()}>
                <Camera className="h-4 w-4" />{t(displayPhoto ? "change" : "photoAdd")}
              </Button>
              {displayPhoto && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setPhoto(null);
                    if (photoInput.current) photoInput.current.value = "";
                  }}
                >
                  <X className="h-4 w-4" />{t("remove")}
                </Button>
              )}
              <input
                ref={photoInput}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  setPhoto(event.target.files?.[0] ?? undefined);
                  event.target.value = "";
                }}
              />
            </div>
          </div>
          <Field label={t("name")} required error={submitted ? nameError : null}>
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder={t("nameHintFull")} maxLength={120} autoComplete="name" />
          </Field>
          {!existing && !prefill?.linkedUserId && (
            <Field label={t("seeuFriend")} hint={t("contactLinkHint")}>
              <LinkFriendField value={link} onChange={setLink} />
            </Field>
          )}
          <Field label={t("categories")} hint={t("categoriesHint")}>
            <CategoryPicker selected={categories} known={contactsQuery.data?.flatMap((item) => item.categories) ?? []} onChange={setCategories} />
          </Field>
          <Field label={t("lastMeeting")} hint={!lastMeeting ? t("lastMeetingOptional") : undefined}>
            <DateField
              value={lastMeeting}
              max={dayIso(today())}
              clearable
              placeholder={t("noMeetingRecorded")}
              onChange={setLastMeeting}
            />
          </Field>
          <Field label={t("frequency")} required error={submitted ? frequencyError : null}>
            <FrequencyPicker value={frequencyValue} unit={frequencyUnit} onChange={(value, unit) => { setFrequencyValue(value); setFrequencyUnit(unit); }} />
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {frequencyLabel(frequencyValue > 0 ? frequencyValue : 1, frequencyUnit)}
              {frequencyUnit !== "never" && ` · ${t("nextDueInline", { date: formatDateLong(nextDue) })}`}
            </p>
          </Field>
          <Field label={t("phone")}>
            <Input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder={t("phoneHint")}
              maxLength={40}
            />
          </Field>
          <Field label={t("emailLabel")} error={submitted ? emailError : null}>
            <Input
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t("emailExample")}
              maxLength={120}
            />
          </Field>
          <Field label={t("birthday")}>
            <DateField value={birthday} max={dayIso(today())} clearable onChange={setBirthday} />
          </Field>
          <Field label={t("contactCityLabel")} hint={linkedUserId ? t("friendCityHelp") : t("contactCityHelp")}>
            {linkedUserId ? (
              <Card className="flex items-center gap-2 p-3 text-sm text-gray-600 dark:text-gray-300">
                <MapPin className="h-4 w-4" />
                {friendCity.isLoading ? t("loading") : friendCity.isError ? (
                  <span className="text-red-600">{errorMessage(friendCity.error)}</span>
                ) : friendCity.data ?? t("friendNoCity")}
              </Card>
            ) : (
              <PlaceField
                value={city}
                onChange={setCity}
                lat={lat}
                lng={lng}
                citiesOnly
                onPlace={(place) => {
                  setLat(place?.lat ?? null);
                  setLng(place?.lng ?? null);
                  setCountry(place?.country ?? null);
                  if (place?.city) setCity(place.city);
                }}
                hint={t("cityHint")}
              />
            )}
          </Field>
          <Field label={t("notes")}>
            <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={t("notesHint")} maxLength={5000} rows={5} />
          </Field>
          <p className="text-xs text-gray-500">{t("requiredFields")}</p>
        </div>
      </main>
      <div
        className={[
          "fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-gray-50/95 p-4",
          "pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur dark:border-gray-800 dark:bg-[#0b0b0f]/95",
        ].join(" ")}
      >
        <div className="mx-auto max-w-2xl">
          <Button size="lg" full loading={save.isPending} onClick={submit}>{t(existing ? "save" : "addTheContact")}</Button>
        </div>
      </div>
    </>
  );
}
