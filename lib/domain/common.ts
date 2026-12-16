import { t } from "@/lib/i18n";

export type FrequencyUnit = "days" | "weeks" | "months" | "years" | "never";
export type RdvStatus = "planifie" | "valide" | "annule";
export type RdvPhase = "upcoming" | "now" | "past" | "done" | "cancelled";
export type PublicField = "avatar" | "name" | "city" | "bio";
export type PublicEventsMode = "none" | "selected" | "all";
export type EventVisibility = "private" | "contacts" | "public";
export type SlotAnswer = "yes" | "maybe" | "no";
export type Rsvp = "pending" | "accepted" | "declined";
export type UserRelation = "none" | "friends" | "sent" | "received";
export type InviteStatus = "pending" | "accepted" | "declined";
export type ProfileRelation = "self" | UserRelation;
export type FriendRequestStatus = "sent" | "accepted" | "already_sent" | "already_friends" | "self" | "not_found";
export type ReportReason = "spam" | "harassment" | "inappropriate" | "fake_profile" | "other";

export interface HasDue {
  nextDueDate: string;
  snoozeUntil: string | null;
}

export type Row = Record<string, unknown>;

export function requiredString(row: Row, key: string): string {
  const value = row[key];
  if (typeof value !== "string") throw new TypeError(`Invalid row field: ${key}`);
  return value;
}

export function requiredNumber(row: Row, key: string): number {
  const value = numberValue(row[key]);
  if (value === null) throw new TypeError(`Invalid row field: ${key}`);
  return value;
}

export function requiredInteger(row: Row, key: string): number {
  const value = requiredNumber(row, key);
  if (!Number.isInteger(value)) throw new TypeError(`Invalid row field: ${key}`);
  return value;
}

export function requiredTimestamp(row: Row, key: string): Date {
  const value = parseTimestamp(row[key]);
  if (value === null) throw new TypeError(`Invalid row field: ${key}`);
  return value;
}

export function stringValue(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

export function trimmedString(value: unknown): string | null {
  const text = stringValue(value)?.trim();
  return text || null;
}

export function numberValue(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function integerValue(value: unknown, fallback: number): number {
  return numberValue(value) === null ? fallback : Math.trunc(numberValue(value)!);
}

export function booleanValue(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

export function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string").map((item) => item.trim()).filter(Boolean) : [];
}

export function parseTimestamp(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function parseCalendarDay(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}/.test(value)) return null;
  return value.slice(0, 10);
}

export function calendarDayToRow(value: string | null | undefined): string | null {
  return value ? value.slice(0, 10) : null;
}

export function timestampToRow(value: Date | null | undefined): string | null {
  return value?.toISOString() ?? null;
}

export function parseFrequencyUnit(value: unknown): FrequencyUnit {
  return value === "days" || value === "weeks" || value === "months" || value === "years" || value === "never" ? value : "months";
}

export function parseRdvStatus(value: unknown): RdvStatus {
  return value === "valide" || value === "annule" ? value : "planifie";
}

export function parseEventVisibility(value: unknown): EventVisibility {
  return value === "contacts" || value === "public" ? value : "private";
}

export function parseRsvp(value: unknown): Rsvp | null {
  return value === "pending" || value === "accepted" || value === "declined" ? value : null;
}

export function parseSlotAnswer(value: unknown): SlotAnswer | null {
  return value === "yes" || value === "maybe" || value === "no" ? value : null;
}

export function parsePublicField(value: unknown): PublicField | null {
  return value === "avatar" || value === "name" || value === "city" || value === "bio" ? value : null;
}

export function parsePublicFields(value: unknown): Set<PublicField> {
  const values: PublicField[] = Array.isArray(value)
    ? value.map(parsePublicField).filter((field): field is PublicField => field !== null)
    : ["avatar", "name"];
  return new Set(values);
}

export function parsePublicEventsMode(value: unknown): PublicEventsMode {
  return value === "selected" || value === "all" ? value : "none";
}

export function parseProfileRelation(value: unknown): ProfileRelation {
  return value === "self" || value === "friends" || value === "sent" || value === "received" ? value : "none";
}

export function parseUserRelation(value: unknown): UserRelation {
  return value === "friends" || value === "sent" || value === "received" ? value : "none";
}

export function placeLabel(city: string | null | undefined, country: string | null | undefined): string | null {
  const parts = [city?.trim(), country?.trim()].filter((part): part is string => Boolean(part));
  if (parts.length === 2 && parts[0].toLowerCase() === parts[1].toLowerCase()) parts.pop();
  return parts.length ? parts.join(", ") : null;
}

export function rdvStatusLabel(status: RdvStatus): string {
  return t(status === "planifie" ? "statusPlanned" : status === "valide" ? "statusDone" : "statusCancelled");
}

export function rdvPhaseLabel(phase: RdvPhase): string {
  switch (phase) {
    case "upcoming": return t("phaseUpcoming");
    case "now": return t("phaseNow");
    case "past": return t("phasePast");
    case "done": return t("statusDone");
    case "cancelled": return t("statusCancelled");
  }
}

export function eventVisibilityLabel(visibility: EventVisibility): string {
  return t(visibility === "private" ? "visPrivate" : visibility === "contacts" ? "visContacts" : "visPublic");
}

export function rsvpLabel(rsvp: Rsvp): string {
  return t(rsvp === "pending" ? "rsvpPending" : rsvp === "accepted" ? "rsvpAccepted" : "rsvpDeclined");
}

export function reportReasonLabel(reason: ReportReason): string {
  return t(reason === "fake_profile" ? "reasonFakeProfile" : reason === "spam" ? "reasonSpam" : reason === "harassment" ? "reasonHarassment" : reason === "inappropriate" ? "reasonInappropriate" : "reasonOther");
}

export function reportReasonValue(reason: ReportReason): ReportReason {
  return reason;
}
