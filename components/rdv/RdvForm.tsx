"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Link2, Plus, Save, Users, X } from "lucide-react";
import { PlaceField } from "@/components/maps";
import { Avatar, Button, Card, DateField, ErrorCard, Field, InfoBox, Input, ListSkeleton, Page, SegmentedControl, Textarea, Toggle, TopBar, useToast } from "@/components/ui";
import { api } from "@/lib/data/api";
import { useCanCreatePublicEvents, useContacts, usePlannedRdv, useRdv, useSaveEvent, useEventSlots } from "@/lib/data/queries";
import { eventVisibilityLabel, rdvDisplayTitle, rdvIsOrganizer, type Contact, type EventInput, type EventSlot, type EventVisibility, type RdvStatus, type Rendezvous } from "@/lib/domain/models";
import { dayIso, nextQuarterHour, parseDay } from "@/lib/domain/dates";
import { compareNames, normalizeLink } from "@/lib/domain/text";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";
import { features } from "@/lib/config";
import { clearRdvDraft, readRdvDraft, saveRdvDraft, takeRdvPrefill, type RdvFormDraft, type RdvPrefill } from "@/components/rdv/prefill";
import { TravelFormHint } from "@/components/rdv/TravelHint";
import { FormAdBanner } from "@/components/ads/PartnerAds";
import { HeldDayWarning } from "@/components/home/ToFixSection";

const maxSlots = 10;

export function RdvForm({ id, contactId, visibility }: { id?: string; contactId?: string; visibility?: string }) {
  const router = useRouter();
  const contacts = useContacts();
  const rdv = useRdv(id ?? null);
  const existing = rdv.data ?? undefined;
  const slots = useEventSlots(existing?.eventId ?? "");
  const ready = contacts.isSuccess && (!id || rdv.isSuccess) && (!existing?.event?.slotsOpen || slots.isSuccess);
  const [prefill, setPrefill] = useState<RdvPrefill | null>(null);
  const [draft, setDraft] = useState<RdvFormDraft | null>(null);
  const [prefillLoaded, setPrefillLoaded] = useState(false);
  useEffect(() => {
    if (!id) {
      setPrefill(takeRdvPrefill());
      setDraft(readRdvDraft());
    }
    setPrefillLoaded(true);
  }, [id]);

  if (!ready || !prefillLoaded) {
    const loadingError = contacts.error ?? rdv.error ?? slots.error;
    return <><TopBar title={t(id ? "editRdv" : "newRdv")} back /><Page>{loadingError ? <ErrorCard error={loadingError} onRetry={() => { void contacts.refetch(); if (id) void rdv.refetch(); if (existing?.eventId) void slots.refetch(); }} /> : <ListSkeleton rows={3} />}</Page></>;
  }
  if (id && !existing) return <>
    <TopBar title={t("errRdvNotFound")} back />
    <Page>
      <ErrorCard error={new Error(t("errRdvNotFound"))} />
      <Button full className="mt-4" onClick={() => router.replace("/")}>{t("backToHome")}</Button>
    </Page>
  </>;
  const initialVisibility: EventVisibility = visibility === "contacts" || visibility === "public" ? visibility : "private";
  return <Editor
    contacts={contacts.data ?? []}
    existing={existing}
    slots={slots.data ?? []}
    contactId={contactId}
    visibility={id ? undefined : initialVisibility}
    prefill={!id ? prefill : null}
    draft={!id ? draft : null}
  />;
}

function Editor({
  contacts,
  existing,
  slots: initialSlots,
  contactId,
  visibility: initialVisibility,
  prefill,
  draft,
}: {
  contacts: Contact[];
  existing?: Rendezvous;
  slots: EventSlot[];
  contactId?: string;
  visibility?: EventVisibility;
  prefill: RdvPrefill | null;
  draft: RdvFormDraft | null;
}) {
  const router = useRouter();
  const client = useQueryClient();
  const toast = useToast();
  const save = useSaveEvent();
  const canPublic = useCanCreatePublicEvents();
  const planned = usePlannedRdv();
  const organizer = !existing || rdvIsOrganizer(existing);
  const [selected, setSelected] = useState<string[]>(() => [
    ...(draft?.selected ?? []),
    ...(existing?.contacts.map((contact) => contact.id) ?? []),
    ...(contactId && contacts.some((contact) => contact.id === contactId) ? [contactId] : []),
  ]);
  const [mode, setMode] = useState<"one" | "slots">(draft?.mode ?? (existing?.event?.slotsOpen ? "slots" : "one"));
  const appointment = existing?.appointmentAt ?? nextQuarterHour();
  const [date, setDate] = useState(draft?.date ?? dayIso(appointment));
  const [time, setTime] = useState(draft?.time ?? `${String(appointment.getHours()).padStart(2, "0")}:${String(appointment.getMinutes()).padStart(2, "0")}`);
  const [timeChanged, setTimeChanged] = useState(false);
  const [title, setTitle] = useState(draft?.title ?? existing?.title ?? (existing ? rdvDisplayTitle(existing) : ""));
  const [location, setLocation] = useState(existing?.location ?? (prefill?.partnerAdId ? prefill.location : draft?.location ?? prefill?.location) ?? "");
  const [lat, setLat] = useState<number | null>(existing?.event?.lat ?? (prefill?.partnerAdId ? prefill.lat : draft?.lat ?? prefill?.lat) ?? null);
  const [lng, setLng] = useState<number | null>(existing?.event?.lng ?? (prefill?.partnerAdId ? prefill.lng : draft?.lng ?? prefill?.lng) ?? null);
  const [approximateCoords, setApproximateCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [description, setDescription] = useState(draft?.description ?? existing?.event?.description ?? "");
  const [link, setLink] = useState(existing?.event?.link ?? (prefill?.partnerAdId && !draft?.link ? prefill.link : draft?.link ?? prefill?.link) ?? "");
  const [notes, setNotes] = useState(draft?.notes ?? existing?.notes ?? "");
  const [eventVisibility, setEventVisibility] = useState<EventVisibility>(draft?.eventVisibility ?? existing?.event?.visibility ?? initialVisibility ?? "private");
  const [status, setStatus] = useState<RdvStatus>(draft?.status ?? existing?.status ?? "planifie");
  const [guestsCanInvite, setGuestsCanInvite] = useState(draft?.guestsCanInvite ?? existing?.event?.guestsCanInvite ?? true);
  const [shareInvites, setShareInvites] = useState(draft?.shareInvites ?? true);
  const [search, setSearch] = useState("");
  const [proposedSlots, setProposedSlots] = useState<Date[]>(() => {
    const restored = draft?.proposedSlots.map((value) => new Date(value)).filter((value) => !Number.isNaN(value.getTime()));
    return restored?.length ? restored : initialSlots.length ? initialSlots.map((slot) => slot.startsAt) : [appointment, new Date(appointment.getTime() + 86_400_000)];
  });
  const [error, setError] = useState<string | null>(null);
  const [reviewed, setReviewed] = useState(false);
  const [partnerAdId, setPartnerAdId] = useState<string | null>(draft?.partnerAdId ?? prefill?.partnerAdId ?? null);
  const whenRef = useRef<HTMLDivElement>(null);
  const slotsRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLDivElement>(null);
  const existingPublic = existing?.event?.visibility === "public";
  const publicAllowed = features.publicEvents && canPublic.data === true;
  const canSelectPublic = existingPublic || publicAllowed;
  const effectiveVisibility = !canSelectPublic && eventVisibility === "public" ? "private" : eventVisibility;

  useEffect(() => {
    if (canPublic.isSuccess && !existingPublic && !publicAllowed && eventVisibility === "public") {
      setEventVisibility("private");
    }
  }, [canPublic.isSuccess, existingPublic, publicAllowed, eventVisibility]);

  useEffect(() => {
    if (existing) return;
    saveRdvDraft({
      selected,
      mode,
      date,
      time,
      title,
      location,
      lat,
      lng,
      description,
      link,
      notes,
      eventVisibility,
      status,
      guestsCanInvite,
      shareInvites,
      proposedSlots: proposedSlots.map((slot) => slot.toISOString()),
      partnerAdId,
    });
  }, [existing, selected, mode, date, time, title, location, lat, lng, description, link, notes, eventVisibility, status, guestsCanInvite, shareInvites, proposedSlots, partnerAdId]);

  const reveal = (target: "when" | "slots" | "link") => {
    const element = target === "when" ? whenRef.current : target === "slots" ? slotsRef.current : linkRef.current;
    element?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const isEditing = Boolean(existing);
  const locked = (contact: Contact) => !organizer && contact.linkedUserId === existing?.event?.organizerId;
  const selectedContacts = contacts.filter((contact) => selected.includes(contact.id)).sort((a, b) => compareNames(a.name, b.name));
  const friends = selectedContacts.filter((contact) => contact.linkedUserId);
  const shown = useMemo(() => contacts.filter((contact) => contact.name.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())).sort((a, b) => compareNames(a.name, b.name)), [contacts, search]);
  const autoTitle = () => {
    if (selectedContacts.length) return selectedContacts.length <= 3 ? t("autoTitleWith", { names: selectedContacts.map((item) => item.name).join(", ") }) : t("autoTitleWithMore", { names: selectedContacts.slice(0, 2).map((item) => item.name).join(", "), n: selectedContacts.length - 2 });
    const place = location.split(",")[0]?.trim();
    if (place && place !== t("placeVideo") && place !== t("placeTbd")) return place === t("placeAtMine") ? t("autoTitleAtMine") : t("autoTitleAt", { place });
    return t("autoTitleDefault");
  };
  const updateSlots = (index: number, patch: Partial<{ date: string; time: string }>) => {
    setProposedSlots((current) => current.map((slot, position) => {
      if (position !== index) return slot;
      const currentDate = patch.date ? parseDay(patch.date) : slot;
      const [hours, minutes] = (patch.time ?? `${String(slot.getHours()).padStart(2, "0")}:${String(slot.getMinutes()).padStart(2, "0")}`).split(":").map(Number);
      return new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate(), hours, minutes);
    }));
  };
  const addSlot = () => setProposedSlots((current) => current.length < maxSlots ? [...current, new Date(current[current.length - 1].getTime() + 86_400_000)] : current);

  const submit = async () => {
    setError(null);
    if (organizer && mode === "one" && (!date || !time || Number.isNaN(new Date(`${date}T${time}`).getTime()))) {
      setError(t("requiredFields"));
      reveal("when");
      return;
    }
    const url = organizer ? normalizeLink(link) : existing?.event?.link ?? null;
    if (organizer && link.trim() && !url) {
      setError(t("errBadLink"));
      reveal("link");
      return;
    }
    const sortedSlots = [...new Set(proposedSlots.map((slot) => slot.getTime()))].sort((a, b) => a - b).map((stamp) => new Date(stamp));
    if (organizer && mode === "slots" && sortedSlots.length < 2) {
      setError(t("slotsAtLeastTwo"));
      reveal("slots");
      return;
    }
    if (!isEditing && organizer && !reviewed && !title.trim() && !location.trim()) {
      setReviewed(true);
      toast.info(t("formCheckBelow"));
      reveal("when");
      return;
    }
    const at = new Date(`${date}T${time}`);
    const inviteUserIds = !isEditing && shareInvites && effectiveVisibility !== "public" ? friends.map((friend) => friend.linkedUserId!).filter(Boolean) : [];
    const input: EventInput = {
      rdvId: existing?.id,
      visibility: organizer ? effectiveVisibility : existing?.event?.visibility,
      title: organizer ? title.trim() || autoTitle() : existing?.title,
      location: organizer ? location : existing?.location,
      description: organizer ? description : existing?.event?.description,
      notes,
      appointmentAt: organizer ? (mode === "slots" ? null : at) : existing?.appointmentAt,
      status,
      slots: organizer && mode === "slots" ? sortedSlots : [],
      contactIds: selected,
      inviteUserIds,
      guestsCanInvite: organizer ? guestsCanInvite : existing?.event?.guestsCanInvite,
      link: url,
      lat: organizer ? lat : existing?.event?.lat,
      lng: organizer ? lng : existing?.event?.lng,
    };
    try {
      const savedId = await save.mutateAsync(input);
      await client.invalidateQueries();
      if (!isEditing) clearRdvDraft();
      if (!isEditing && partnerAdId) void api.trackAd(partnerAdId, "rdv_created").catch(() => undefined);
      toast.success(isEditing ? t("rdvUpdated") : inviteUserIds.length === 0 ? t("rdvPlanned") : inviteUserIds.length === 1 ? t("invitationSentTo", { name: friends[0]?.name ?? "" }) : t("invitationsSentN", { n: inviteUserIds.length }));
      if (isEditing) router.back();
      else router.replace(effectiveVisibility === "private" && selected.length === 0 ? `/rdv/${savedId}?share=1` : `/rdv/${savedId}`);
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  };

  return (
    <>
      <TopBar title={t(isEditing ? "editRdv" : "newRdv")} back helpTips={["formVisibility", "formWithWhom", "formDateMode", "formSlots", "formGuests", "formNotes"]} />
      <Page className="pb-28">
        {organizer && (
          <VisibilityField
            value={effectiveVisibility}
            includePublic={canSelectPublic}
            onChange={(value) => {
              setEventVisibility(value);
              if (value === "public") setMode("one");
            }}
          />
        )}
        {!organizer && <MemberEditHint />}

        <div className="pt-2">
          <ContactPickerField
            contacts={contacts}
            label={t(organizer ? "withWhomOptional" : "participants")}
            selectedContacts={selectedContacts}
            shown={shown}
            selected={selected}
            search={search}
            visibility={effectiveVisibility}
            locked={locked}
            onSearch={setSearch}
            onRemove={(contactId) => setSelected((value) => value.filter((id) => id !== contactId))}
            onToggle={(contactId, checked) => setSelected((value) => checked ? [...value, contactId] : value.filter((id) => id !== contactId))}
          />
        </div>

        {organizer && effectiveVisibility !== "public" && (
          <GuestsInviteToggle value={guestsCanInvite} onChange={setGuestsCanInvite} />
        )}
        {organizer && effectiveVisibility !== "public" && !(existing && mode === "one" && status !== "planifie") && (
          <div className="my-4">
            <SegmentedControl
              options={[
                { value: "one", label: t("oneDate") },
                { value: "slots", label: t("severalSlots") },
              ]}
              value={mode}
              onChange={setMode}
            />
          </div>
        )}
        {organizer && mode === "one" && (
          <div ref={whenRef} className="grid scroll-mt-24 grid-cols-2 gap-3">
            <Field label={t("date")} error={error === t("requiredFields") ? error : null}>
              <DateField value={date} onChange={setDate} />
            </Field>
            <Field label={t("time")}>
              <Input
                type="time"
                value={time}
                onChange={(event) => {
                  setTime(event.target.value);
                  setTimeChanged(true);
                }}
              />
            </Field>
          </div>
        )}
        {organizer && mode === "one" && date && (
          <HeldDayWarning planned={planned.data ?? []} day={parseDay(date)} exceptRdv={existing?.id} />
        )}
        {organizer && mode === "slots" && (
          <div ref={slotsRef}>
            <ProposedSlotsField
              slots={proposedSlots}
              error={error === t("slotsAtLeastTwo") ? error : null}
              onUpdate={updateSlots}
              onRemove={(index) => setProposedSlots((value) => value.filter((_, position) => position !== index))}
              onAdd={addSlot}
            />
          </div>
        )}

        {organizer && (
          <>
            <Field label={t("titleOptional")} className="mt-4">
              <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={autoTitle()} maxLength={120} />
            </Field>
            <Field label={t("placeOptional")} className="mt-4">
              <PlaceField
                value={location}
                onChange={setLocation}
                lat={lat}
                lng={lng}
                onPlace={(place) => {
                  setLat(place?.lat ?? null);
                  setLng(place?.lng ?? null);
                  setPartnerAdId(null);
                }}
                onApproximatePosition={setApproximateCoords}
              />
              {lat !== null && lng !== null && (
                <TravelFormHint lat={lat} lng={lng} eventId={existing?.eventId ?? undefined} />
              )}
              {!isEditing && !partnerAdId && (
                <div className="mt-2">
                  <FormAdBanner
                    lat={lat ?? approximateCoords?.lat ?? null}
                    lng={lng ?? approximateCoords?.lng ?? null}
                    at={timeChanged && mode === "one" ? new Date(`${date}T${time}`) : null}
                    onPick={(picked) => {
                      if (picked.location) setLocation(picked.location);
                      setLat(picked.lat ?? null);
                      setLng(picked.lng ?? null);
                      setLink(picked.link ?? "");
                      setPartnerAdId(picked.partnerAdId ?? null);
                    }}
                  />
                </div>
              )}
            </Field>
            <Field label={t("linkLabel")} error={error === t("errBadLink") ? error : null} className="mt-4">
              <div ref={linkRef} className="relative scroll-mt-24">
                <Link2 className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                <Input
                  value={link}
                  onChange={(event) => setLink(event.target.value)}
                  placeholder={t("linkHint")}
                  maxLength={500}
                  className="pl-9"
                />
              </div>
            </Field>
            <Field
              label={`${t("descriptionLabel")} ${t("tagShared")}`}
              hint={t(effectiveVisibility === "private" ? "descriptionHintAll" : "descriptionHint")}
              className="mt-4"
            >
              <Textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder={t("descriptionPlaceholder")}
                maxLength={2000}
                rows={4}
              />
            </Field>
          </>
        )}

        <Field label={t("notesOptional")} hint={t("notesPrivateHint")} className="mt-4">
          <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={t("notesRdvHint")} rows={4} />
        </Field>
        {existing && organizer && !existing.event?.slotsOpen && (
          <RdvStatusField value={status} visibility={effectiveVisibility} onChange={setStatus} />
        )}

        {!isEditing && friends.length > 0 && effectiveVisibility !== "public" && (
          <InviteFriendsToggle friends={friends} mode={mode} value={shareInvites} onChange={setShareInvites} />
        )}
        {!isEditing && effectiveVisibility === "contacts" && (
          <div className="mt-4"><InfoBox tone="violet">{t("contactsBroadcastHint")}</InfoBox></div>
        )}
        {!isEditing && (
          <p className="mt-4 text-xs text-gray-500">{t(effectiveVisibility === "public" ? "publicPhotosHint" : "photosAfterSave")}</p>
        )}
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur dark:border-gray-800 dark:bg-gray-950/95">
          <div className="mx-auto max-w-2xl">
            <Button full size="lg" loading={save.isPending} onClick={() => void submit()}>
              <Save className="h-5 w-5" />
              {t(isEditing ? "saveChanges" : mode === "slots" ? "proposeSlots" : "planTheRdv")}
            </Button>
          </div>
        </div>
      </Page>
    </>
  );
}

function VisibilityField({
  value,
  includePublic,
  onChange,
}: {
  value: EventVisibility;
  includePublic: boolean;
  onChange(value: EventVisibility): void;
}) {
  const options: EventVisibility[] = includePublic ? ["private", "contacts", "public"] : ["private", "contacts"];
  return (
    <Field label={t("whoCanSee")}>
      <div className="space-y-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={`w-full rounded-2xl border p-3 text-left ${
              value === option
                ? "border-brand-500 bg-brand-50 dark:bg-brand-950/40"
                : "border-gray-200 dark:border-gray-800"
            }`}
          >
            <span className="font-semibold">{eventVisibilityLabel(option)}</span>
            <span className="mt-1 block text-sm text-gray-500">
              {t(option === "private" ? "visPrivateHelp" : option === "contacts" ? "visContactsHelp" : "visPublicHelp")}
            </span>
          </button>
        ))}
      </div>
    </Field>
  );
}

function MemberEditHint() {
  return <div className="mb-4 rounded-2xl bg-brand-50 p-3 text-sm text-brand-900 dark:bg-brand-950 dark:text-brand-100">{t("memberEditHint")}</div>;
}

function ContactPickerField({
  contacts,
  label,
  selectedContacts,
  shown,
  selected,
  search,
  visibility,
  locked,
  onSearch,
  onRemove,
  onToggle,
}: {
  contacts: Contact[];
  label: string;
  selectedContacts: Contact[];
  shown: Contact[];
  selected: string[];
  search: string;
  visibility: EventVisibility;
  locked(contact: Contact): boolean;
  onSearch(value: string): void;
  onRemove(contactId: string): void;
  onToggle(contactId: string, checked: boolean): void;
}) {
  return (
    <Field
      label={label}
      hint={t(visibility === "private" ? "withWhomPrivateHint" : "withWhomHint")}
    >
      {selectedContacts.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {selectedContacts.map((contact) => (
            <button
              key={contact.id}
              type="button"
              aria-label={locked(contact) ? contact.name : t("removeName", { name: contact.name })}
              disabled={locked(contact)}
              onClick={() => onRemove(contact.id)}
              className="flex items-center gap-1.5 rounded-full bg-brand-100 py-1 pl-1 pr-2 text-sm dark:bg-brand-900"
            >
              <Avatar name={contact.name} path={contact.photoPath} size={24} />
              <span>{contact.name}</span>
              {locked(contact) ? <Users className="h-3 w-3" /> : <X className="h-3 w-3" />}
            </button>
          ))}
        </div>
      )}
      <Input value={search} onChange={(event) => onSearch(event.target.value)} placeholder={t("searchContact")} />
      <div className="mt-2 max-h-56 divide-y divide-gray-100 overflow-y-auto rounded-2xl border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
        {shown.map((contact) => (
          <label key={contact.id} className="flex min-h-12 items-center gap-3 px-3">
            <Avatar name={contact.name} path={contact.photoPath} size={34} />
            <span className="flex-1 text-sm font-medium">{contact.name}</span>
            <input
              type="checkbox"
              checked={selected.includes(contact.id)}
              disabled={locked(contact)}
              onChange={(event) => onToggle(contact.id, event.target.checked)}
            />
          </label>
        ))}
        {!shown.length && (
          <p className="p-4 text-center text-sm text-gray-500">
            {contacts.length
              ? t("noMatchingContact")
              : t(visibility === "contacts" ? "withWhomEmptyFriends" : "withWhomEmptyPrivate")}
          </p>
        )}
      </div>
    </Field>
  );
}

function GuestsInviteToggle({ value, onChange }: { value: boolean; onChange(value: boolean): void }) {
  return (
    <div className="my-4 flex items-center justify-between gap-3 rounded-2xl border border-gray-200 p-3 dark:border-gray-800">
      <div>
        <p className="text-sm font-medium">{t("guestsCanInvite")}</p>
        <p className="mt-1 text-xs text-gray-500">{t(value ? "guestsCanInviteOnHelp" : "guestsCanInviteHelp")}</p>
      </div>
      <Toggle checked={value} onChange={onChange} />
    </div>
  );
}

function ProposedSlotsField({
  slots,
  error,
  onUpdate,
  onRemove,
  onAdd,
}: {
  slots: Date[];
  error: string | null;
  onUpdate(index: number, patch: Partial<{ date: string; time: string }>): void;
  onRemove(index: number): void;
  onAdd(): void;
}) {
  return (
    <div className="scroll-mt-24">
      <Field label={t("slotsLabel")} hint={`${t("slotsHint")} ${t("slotsOrganizerOnlyFree")}`} error={error}>
        <div className="space-y-2">
          {slots.map((slot, index) => (
            <div key={index} className="flex items-center gap-2">
              <DateField value={dayIso(slot)} onChange={(value) => onUpdate(index, { date: value })} />
              <Input
                className="w-32"
                type="time"
                value={`${String(slot.getHours()).padStart(2, "0")}:${String(slot.getMinutes()).padStart(2, "0")}`}
                onChange={(event) => onUpdate(index, { time: event.target.value })}
              />
              <Button
                size="sm"
                variant="ghost"
                aria-label={t("remove")}
                disabled={slots.length <= 2}
                onClick={() => onRemove(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
        {slots.length < maxSlots && (
          <Button className="mt-2" variant="secondary" onClick={onAdd}>
            <Plus className="h-4 w-4" />{t("addSlot")}
          </Button>
        )}
      </Field>
    </div>
  );
}

function RdvStatusField({
  value,
  visibility,
  onChange,
}: {
  value: RdvStatus;
  visibility: EventVisibility;
  onChange(value: RdvStatus): void;
}) {
  const hint = value === "valide"
    ? "statusHintDone"
    : value === "annule"
      ? visibility === "private" ? "statusHintCancelled" : "statusHintCancelledAll"
      : "statusHintPlanned";
  return (
    <Field label={t("status")} hint={t(hint)} className="mt-4">
      <select
        className="block h-11 w-full rounded-xl border border-gray-300 bg-white px-3 text-base dark:border-gray-700 dark:bg-gray-900"
        value={value}
        onChange={(event) => onChange(event.target.value as RdvStatus)}
      >
        <option value="planifie">{t("statusPlanned")}</option>
        <option value="valide">{t("statusDone")}</option>
        <option value="annule">{t("statusCancelled")}</option>
      </select>
    </Field>
  );
}

function InviteFriendsToggle({
  friends,
  mode,
  value,
  onChange,
}: {
  friends: Contact[];
  mode: "one" | "slots";
  value: boolean;
  onChange(value: boolean): void;
}) {
  return (
    <Card className="mt-4 border-brand-200 bg-brand-50 dark:border-brand-900 dark:bg-brand-950/40">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{t("sendTo", { names: friends.map((friend) => friend.name).join(", ") })}</p>
          <p className="text-xs text-gray-500">
            {t(value ? mode === "slots" ? "shareSlotsHelp" : "sharePlannedHelp" : "shareOffHelp")}
          </p>
        </div>
        <Toggle checked={value} onChange={onChange} />
      </div>
    </Card>
  );
}
