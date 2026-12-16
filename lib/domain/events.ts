import { t } from "@/lib/i18n";
import {
  booleanValue,
  integerValue,
  numberValue,
  parseEventVisibility,
  parseRdvStatus,
  parseRsvp,
  parseSlotAnswer,
  parseTimestamp,
  Row,
  requiredString,
  requiredTimestamp,
  stringList,
  stringValue,
  trimmedString,
  timestampToRow,
  type EventVisibility,
  type RdvPhase,
  type RdvStatus,
  type Rsvp,
  type SlotAnswer,
} from "./common";
import { compareNames } from "./text";
import { parseContactLite, parsePhoto, type ContactLite, type Photo } from "./people";

export interface EventInfo {
  id: string;
  organizerId: string;
  link: string | null;
  lat: number | null;
  lng: number | null;
  visibility: EventVisibility;
  slotsOpen: boolean;
  description: string | null;
  memberCount: number;
  goingCount: number;
  guestsCanInvite: boolean;
}

export function parseEventInfo(row: Row): EventInfo {
  return {
    id: requiredString(row, "id"),
    organizerId: requiredString(row, "organizer_id"),
    link: trimmedString(row.link),
    lat: numberValue(row.lat),
    lng: numberValue(row.lng),
    visibility: parseEventVisibility(row.visibility),
    slotsOpen: booleanValue(row.slots_open, false),
    description: trimmedString(row.description),
    memberCount: integerValue(row.member_count, 1),
    goingCount: integerValue(row.going_count, 1),
    guestsCanInvite: booleanValue(row.guests_can_invite, true),
  };
}

export interface Rendezvous {
  showOnProfile: boolean;
  id: string;
  userId: string;
  title: string | null;
  location: string | null;
  notes: string | null;
  appointmentAt: Date;
  status: RdvStatus;
  eventId: string | null;
  event: EventInfo | null;
  rsvp: Rsvp | null;
  chatReadAt: Date | null;
  contacts: ContactLite[];
  photos: Photo[];
}

export function parseRendezvous(row: Row): Rendezvous {
  const links = Array.isArray(row.contact_rendezvous) ? row.contact_rendezvous : [];
  const contacts = links
    .map((link) => (typeof link === "object" && link !== null ? (link as Row).contacts : null))
    .filter((contact): contact is Row => typeof contact === "object" && contact !== null && !Array.isArray(contact))
    .map(parseContactLite)
    .sort((a, b) => compareNames(a.name, b.name));
  const photos = (Array.isArray(row.photos) ? row.photos : [])
    .filter((photo): photo is Row => typeof photo === "object" && photo !== null && !Array.isArray(photo))
    .map((photo) => parsePhoto(photo))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const eventRow = typeof row.events === "object" && row.events !== null && !Array.isArray(row.events) ? row.events as Row : null;
  return {
    showOnProfile: booleanValue(row.show_on_profile, false),
    id: requiredString(row, "id"),
    userId: requiredString(row, "user_id"),
    title: trimmedString(row.title),
    location: trimmedString(row.location),
    notes: trimmedString(row.notes),
    appointmentAt: requiredTimestamp(row, "appointment_at"),
    status: parseRdvStatus(row.status),
    eventId: stringValue(row.event_id),
    event: eventRow ? parseEventInfo(eventRow) : null,
    rsvp: parseRsvp(row.rsvp),
    chatReadAt: parseTimestamp(row.chat_read_at),
    contacts,
    photos,
  };
}

export function rdvIsShared(rdv: Rendezvous): boolean {
  return rdv.event !== null && (rdv.event.memberCount > 1 || rdv.event.visibility !== "private");
}

export function rdvIsTentative(rdv: Rendezvous): boolean {
  return rdv.rsvp === "pending";
}

export function rdvIsOrganizer(rdv: Rendezvous): boolean {
  return rdv.event === null || rdv.event.organizerId === rdv.userId;
}

export function rdvSlotsOpen(rdv: Rendezvous): boolean {
  return rdv.event?.slotsOpen ?? false;
}

export function rdvVisibility(rdv: Rendezvous): EventVisibility {
  return rdv.event?.visibility ?? "private";
}

export function rdvPhase(rdv: Rendezvous, now = new Date()): RdvPhase {
  if (rdv.status === "valide") return "done";
  if (rdv.status === "annule") return "cancelled";
  if (rdvSlotsOpen(rdv) || rdv.appointmentAt > now) return "upcoming";
  return now < new Date(rdv.appointmentAt.getTime() + 3 * 60 * 60 * 1000) ? "now" : "past";
}

export function rdvNeedsConfirmation(rdv: Rendezvous, now = new Date()): boolean {
  return rdvIsOrganizer(rdv) && rdvPhase(rdv, now) === "past";
}

export function rdvDisplayTitle(rdv: Rendezvous): string {
  return rdvTitle(rdv.title, rdv.contacts.map((contact) => contact.name));
}

export interface FeedEvent {
  id: string;
  organizerId: string;
  organizerName: string;
  organizerUsername: string | null;
  visibility: EventVisibility;
  title: string | null;
  location: string | null;
  description: string | null;
  appointmentAt: Date;
  status: RdvStatus;
  slotsOpen: boolean;
  going: number;
  myRdvId: string | null;
  myRsvp: Rsvp | null;
  isMine: boolean;
  canPost: boolean;
  organizerIsFriend: boolean;
  mutedEvent: boolean;
  mutedOrganizer: boolean;
  link: string | null;
  lat: number | null;
  lng: number | null;
}

export function parseFeedEvent(row: Row): FeedEvent {
  return {
    id: requiredString(row, "id"),
    organizerId: requiredString(row, "organizer_id"),
    organizerName: stringValue(row.organizer_name) ?? "SeeU",
    organizerUsername: stringValue(row.organizer_username),
    visibility: parseEventVisibility(row.visibility),
    title: trimmedString(row.title),
    location: trimmedString(row.location),
    description: trimmedString(row.description),
    appointmentAt: requiredTimestamp(row, "appointment_at"),
    status: parseRdvStatus(row.status),
    slotsOpen: booleanValue(row.slots_open, false),
    going: integerValue(row.going, 1),
    myRdvId: stringValue(row.my_rdv_id),
    myRsvp: parseRsvp(row.my_rsvp),
    isMine: booleanValue(row.is_mine, false),
    canPost: booleanValue(row.can_post, false),
    organizerIsFriend: booleanValue(row.organizer_is_friend, false),
    mutedEvent: booleanValue(row.muted_event, false),
    mutedOrganizer: booleanValue(row.muted_organizer, false),
    link: trimmedString(row.link),
    lat: numberValue(row.lat),
    lng: numberValue(row.lng),
  };
}

export function feedEventJoined(event: FeedEvent): boolean {
  return event.myRdvId !== null && event.myRsvp !== "declined";
}

export function feedEventDisplayTitle(event: FeedEvent): string {
  return event.title ?? t("eventBy", { name: event.organizerName });
}

export interface Participant {
  userId: string;
  name: string;
  username: string | null;
  role: string;
  isFriend: boolean;
  viaLink: boolean;
  linkSharedBy: string | null;
}

export function parseParticipant(row: Row): Participant {
  return {
    userId: requiredString(row, "user_id"),
    name: stringValue(row.display_name) ?? "SeeU",
    username: stringValue(row.username),
    role: stringValue(row.rsvp) ?? "pending",
    isFriend: booleanValue(row.is_friend, false),
    viaLink: booleanValue(row.via_link, false),
    linkSharedBy: stringValue(row.link_shared_by),
  };
}

export function participantIsOrganizer(participant: Participant): boolean {
  return participant.role === "organizer";
}

export interface LinkedEvent {
  eventId: string;
  title: string | null;
  location: string | null;
  description: string | null;
  startsAt: Date;
  slotsOpen: boolean;
  status: RdvStatus;
  visibility: EventVisibility;
  going: number;
  link: string | null;
  lat: number | null;
  lng: number | null;
  organizerId: string;
  organizerName: string;
  organizerUsername: string | null;
  sharedByName: string | null;
  isMine: boolean;
  myRdvId: string | null;
  myRsvp: Rsvp | null;
  removed: boolean;
}

export function parseLinkedEvent(row: Row): LinkedEvent {
  return {
    eventId: requiredString(row, "event_id"),
    title: stringValue(row.title),
    location: stringValue(row.location),
    description: stringValue(row.description),
    startsAt: requiredTimestamp(row, "starts_at"),
    slotsOpen: booleanValue(row.slots_open, false),
    status: parseRdvStatus(row.status),
    visibility: parseEventVisibility(row.visibility),
    going: integerValue(row.going, 1),
    link: stringValue(row.link),
    lat: numberValue(row.lat),
    lng: numberValue(row.lng),
    organizerId: requiredString(row, "organizer_id"),
    organizerName: stringValue(row.organizer_name) ?? "SeeU",
    organizerUsername: stringValue(row.organizer_username),
    sharedByName: stringValue(row.shared_by_name),
    isMine: booleanValue(row.is_mine, false),
    myRdvId: stringValue(row.my_rdv_id),
    myRsvp: parseRsvp(row.my_rsvp),
    removed: booleanValue(row.removed, false),
  };
}

export function linkedEventJoined(event: LinkedEvent): boolean {
  return event.myRdvId !== null && event.myRsvp !== "declined";
}

export function linkedEventDisplayTitle(event: LinkedEvent): string {
  return event.title?.trim() || t("eventBy", { name: event.organizerName });
}

export interface EventGuest {
  contactId: string | null;
  name: string;
  addedBy: string;
  addedByName: string;
  isMine: boolean;
}

export function parseEventGuest(row: Row): EventGuest {
  return {
    contactId: stringValue(row.contact_id),
    name: requiredString(row, "name"),
    addedBy: requiredString(row, "added_by"),
    addedByName: stringValue(row.added_by_name) ?? "SeeU",
    isMine: booleanValue(row.is_mine, false),
  };
}

export interface EventSlot {
  id: string;
  startsAt: Date;
  yes: number;
  maybe: number;
  no: number;
  myAnswer: SlotAnswer | null;
  yesNames: string[];
  maybeNames: string[];
  noNames: string[];
}

export function parseEventSlot(row: Row): EventSlot {
  return {
    id: requiredString(row, "id"),
    startsAt: requiredTimestamp(row, "starts_at"),
    yes: integerValue(row.yes, 0),
    maybe: integerValue(row.maybe, 0),
    no: integerValue(row.no, 0),
    myAnswer: parseSlotAnswer(row.my_answer),
    yesNames: stringList(row.yes_names),
    maybeNames: stringList(row.maybe_names),
    noNames: stringList(row.no_names),
  };
}

export function eventSlotScore(slot: EventSlot): number {
  return slot.yes + slot.maybe * 0.5;
}

export function bestSlots(slots: EventSlot[]): EventSlot[] {
  if (!slots.length) return [];
  const top = Math.max(...slots.map(eventSlotScore));
  return top <= 0 ? [] : slots.filter((slot) => eventSlotScore(slot) === top);
}

export interface EventInput {
  rdvId?: string | null;
  visibility?: EventVisibility;
  title?: string | null;
  location?: string | null;
  description?: string | null;
  notes?: string | null;
  appointmentAt?: Date | null;
  status?: RdvStatus;
  slots?: Date[];
  contactIds?: string[];
  inviteUserIds?: string[];
  guestsCanInvite?: boolean;
  link?: string | null;
  lat?: number | null;
  lng?: number | null;
}

export function eventInputToRow(input: EventInput): Row {
  return {
    ...(input.rdvId ? { rdv_id: input.rdvId } : {}),
    visibility: input.visibility ?? "private",
    title: trimmedString(input.title),
    location: trimmedString(input.location),
    description: trimmedString(input.description),
    notes: trimmedString(input.notes),
    appointment_at: timestampToRow(input.appointmentAt),
    status: input.status ?? "planifie",
    slots: (input.slots ?? []).map((date) => date.toISOString()),
    contact_ids: [...new Set(input.contactIds ?? [])],
    invite_user_ids: [...new Set(input.inviteUserIds ?? [])],
    guests_can_invite: input.guestsCanInvite ?? true,
    link: trimmedString(input.link),
    lat: input.lat ?? null,
    lng: input.lng ?? null,
  };
}

export interface RdvInput {
  title?: string | null;
  location?: string | null;
  notes?: string | null;
  appointmentAt: Date;
  status?: RdvStatus | null;
}

export function rdvInputToRow(input: RdvInput): Row {
  return {
    title: trimmedString(input.title),
    location: trimmedString(input.location),
    notes: trimmedString(input.notes),
    appointment_at: input.appointmentAt.toISOString(),
    ...(input.status ? { status: input.status } : {}),
  };
}

export function rdvTitle(title: string | null, names: string[]): string {
  const cleanTitle = title?.trim();
  if (cleanTitle) return cleanTitle;
  if (!names.length) return t("rdvGeneric");
  return names.length <= 3 ? t("withNames", { names: names.join(", ") }) : t("withNamesMore", { names: names.slice(0, 2).join(", "), n: names.length - 2 });
}

export interface ChatMessage {
  id: string;
  userId: string;
  authorName: string;
  body: string;
  createdAt: Date;
}

export function parseChatMessage(row: Row, now = new Date()): ChatMessage {
  return {
    id: requiredString(row, "id"),
    userId: requiredString(row, "user_id"),
    authorName: stringValue(row.author_name) ?? "",
    body: requiredString(row, "body"),
    createdAt: parseTimestamp(row.created_at) ?? now,
  };
}
