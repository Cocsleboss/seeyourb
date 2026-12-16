import { t } from "@/lib/i18n";
import {
  booleanValue,
  calendarDayToRow,
  HasDue,
  integerValue,
  numberValue,
  parseCalendarDay,
  parsePublicEventsMode,
  parsePublicFields,
  parseTimestamp,
  placeLabel,
  Row,
  requiredInteger,
  requiredString,
  stringList,
  stringValue,
  trimmedString,
  type FrequencyUnit,
  parseFrequencyUnit,
} from "./common";

export interface Profile {
  id: string;
  email: string | null;
  displayName: string | null;
  username: string | null;
  birthday: string | null;
  timezone: string;
  locale: string;
  notifyPush: boolean;
  notifyEmail: boolean;
  dailyHour: number;
  dueLeadDays: number;
  rdvReminderMinutes: number;
  avatarPath: string | null;
  bio: string | null;
  homeCity: string | null;
  homeCountry: string | null;
  homeLat: number | null;
  homeLng: number | null;
  publicProfile: boolean;
  publicFields: Set<"avatar" | "name" | "city" | "bio">;
  publicEvents: "none" | "selected" | "all";
  friendsSeeCity: boolean;
  notifyTravel: boolean;
  bannedAt: Date | null;
}

export function parseProfile(row: Row): Profile {
  return {
    id: requiredString(row, "id"),
    email: stringValue(row.email),
    displayName: stringValue(row.display_name),
    username: stringValue(row.username),
    birthday: parseCalendarDay(row.birthday),
    timezone: stringValue(row.timezone) ?? "Europe/Paris",
    locale: stringValue(row.locale) ?? "fr",
    notifyPush: booleanValue(row.notify_push, true),
    notifyEmail: booleanValue(row.notify_email, true),
    dailyHour: integerValue(row.daily_hour, 8),
    dueLeadDays: integerValue(row.due_lead_days, 0),
    rdvReminderMinutes: integerValue(row.rdv_reminder_minutes, 30),
    avatarPath: stringValue(row.avatar_path),
    bio: trimmedString(row.bio),
    homeCity: trimmedString(row.home_city),
    homeCountry: trimmedString(row.home_country),
    homeLat: numberValue(row.home_lat),
    homeLng: numberValue(row.home_lng),
    publicProfile: booleanValue(row.public_profile, false),
    publicFields: parsePublicFields(row.public_fields),
    publicEvents: parsePublicEventsMode(row.public_events),
    friendsSeeCity: booleanValue(row.friends_see_city, true),
    notifyTravel: booleanValue(row.notify_travel, true),
    bannedAt: parseTimestamp(row.banned_at),
  };
}

export function profileName(profile: Profile): string {
  return trimmedString(profile.displayName) ?? profile.username ?? profile.email?.split("@")[0] ?? "";
}

export function profileFirstName(profile: Profile): string {
  return profileName(profile).split(/\s+/)[0] ?? "";
}

export function profileHasHome(profile: Profile): boolean {
  return profile.homeLat !== null && profile.homeLng !== null;
}

export function profileHomeLabel(profile: Profile): string | null {
  return placeLabel(profile.homeCity, profile.homeCountry);
}

export function profileToRow(profile: Profile): Row {
  return {
    id: profile.id,
    email: profile.email,
    display_name: profile.displayName,
    username: profile.username,
    birthday: calendarDayToRow(profile.birthday),
    timezone: profile.timezone,
    notify_push: profile.notifyPush,
    notify_email: profile.notifyEmail,
    daily_hour: profile.dailyHour,
    due_lead_days: profile.dueLeadDays,
    rdv_reminder_minutes: profile.rdvReminderMinutes,
  };
}

export interface Contact extends HasDue {
  id: string;
  userId: string;
  name: string;
  photoPath: string | null;
  categories: string[];
  phone: string | null;
  email: string | null;
  birthday: string | null;
  notes: string | null;
  lastMeetingDate: string | null;
  frequencyValue: number;
  frequencyUnit: FrequencyUnit;
  seeSoon: boolean;
  linkedUserId: string | null;
  createdAt: Date | null;
  addedOn: string | null;
  city: string | null;
  country: string | null;
  lat: number | null;
  lng: number | null;
}

export function parseContact(row: Row): Contact {
  return {
    id: requiredString(row, "id"),
    userId: requiredString(row, "user_id"),
    name: requiredString(row, "name"),
    photoPath: stringValue(row.photo_path),
    categories: stringList(row.categories),
    phone: trimmedString(row.phone),
    email: trimmedString(row.email),
    birthday: parseCalendarDay(row.birthday),
    notes: trimmedString(row.notes),
    lastMeetingDate: parseCalendarDay(row.last_meeting_date),
    frequencyValue: requiredInteger(row, "frequency_value"),
    frequencyUnit: parseFrequencyUnit(row.frequency_unit),
    nextDueDate: parseCalendarDay(row.next_due_date) ?? "9999-12-31",
    snoozeUntil: parseCalendarDay(row.snooze_until),
    seeSoon: booleanValue(row.see_soon, false),
    linkedUserId: stringValue(row.linked_user_id),
    createdAt: parseTimestamp(row.created_at),
    addedOn: parseCalendarDay(row.added_on),
    city: trimmedString(row.city),
    country: trimmedString(row.country),
    lat: numberValue(row.lat),
    lng: numberValue(row.lng),
  };
}

export function contactCityLabel(contact: Contact): string | null {
  return placeLabel(contact.city, contact.country);
}

export function contactCategoryLabel(contact: Pick<Contact, "categories">): string | null {
  return contact.categories.length ? contact.categories.join(" · ") : null;
}

export function contactLite(contact: Contact): ContactLite {
  return { id: contact.id, name: contact.name, photoPath: contact.photoPath, categories: contact.categories, linkedUserId: contact.linkedUserId };
}

export interface ContactInput {
  name: string;
  categories?: string[];
  phone?: string | null;
  email?: string | null;
  birthday?: string | null;
  notes?: string | null;
  lastMeetingDate?: string | null;
  frequencyValue?: number;
  frequencyUnit?: FrequencyUnit;
  linkedUserId?: string | null;
  city?: string | null;
  country?: string | null;
  lat?: number | null;
  lng?: number | null;
}

export function contactInputToRow(input: ContactInput): Row {
  return {
    name: input.name.trim(),
    categories: [...new Set((input.categories ?? []).map((category) => category.trim()).filter(Boolean))],
    phone: trimmedString(input.phone),
    email: trimmedString(input.email),
    birthday: calendarDayToRow(input.birthday),
    notes: trimmedString(input.notes),
    last_meeting_date: calendarDayToRow(input.lastMeetingDate),
    frequency_value: input.frequencyValue ?? 1,
    frequency_unit: input.frequencyUnit ?? "never",
    ...(input.linkedUserId ? { linked_user_id: input.linkedUserId } : {}),
    city: trimmedString(input.city),
    country: trimmedString(input.country),
    lat: input.lat ?? null,
    lng: input.lng ?? null,
  };
}

export interface ContactLite {
  id: string;
  name: string;
  photoPath: string | null;
  categories: string[];
  linkedUserId: string | null;
}

export function parseContactLite(row: Row): ContactLite {
  return {
    id: requiredString(row, "id"),
    name: requiredString(row, "name"),
    photoPath: stringValue(row.photo_path),
    categories: stringList(row.categories),
    linkedUserId: stringValue(row.linked_user_id),
  };
}

export function contactLiteCategoryLabel(contact: ContactLite): string | null {
  return contact.categories.length ? contact.categories.join(" · ") : null;
}

export interface Photo {
  id: string;
  userId: string;
  contactId: string | null;
  rendezvousId: string | null;
  storagePath: string;
  thumbPath: string | null;
  caption: string | null;
  createdAt: Date;
}

export function parsePhoto(row: Row, now = new Date()): Photo {
  return {
    id: requiredString(row, "id"),
    userId: requiredString(row, "user_id"),
    contactId: stringValue(row.contact_id),
    rendezvousId: stringValue(row.rendezvous_id),
    storagePath: requiredString(row, "storage_path"),
    thumbPath: stringValue(row.thumb_path),
    caption: stringValue(row.caption),
    createdAt: parseTimestamp(row.created_at) ?? now,
  };
}

export function photoPreviewPath(photo: Photo): string {
  return photo.thumbPath ?? photo.storagePath;
}

export function photoAllPaths(photo: Photo): string[] {
  return [photo.storagePath, ...(photo.thumbPath ? [photo.thumbPath] : [])];
}

export function frequencyPresetLabel(value: number, unit: FrequencyUnit): string {
  switch (unit) {
    case "days": return t("nDays", { n: value });
    case "weeks": return t("nWeeks", { n: value });
    case "months": return t("nMonths", { n: value });
    case "years": return t("nYears", { n: value });
    case "never": return t("freqNever");
  }
}

export const frequencyPresets = [
  { value: 1, unit: "weeks" },
  { value: 2, unit: "weeks" },
  { value: 1, unit: "months" },
  { value: 2, unit: "months" },
  { value: 3, unit: "months" },
  { value: 6, unit: "months" },
  { value: 1, unit: "years" },
] as const;

export function categorySuggestions(): string[] {
  return [t("catFamily"), t("catFriends"), t("catWork"), t("catOther")];
}

export interface FrequencyPreset {
  value: number;
  unit: FrequencyUnit;
}
