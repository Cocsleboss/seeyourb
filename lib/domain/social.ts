import { t } from "@/lib/i18n";
import {
  booleanValue,
  integerValue,
  parseProfileRelation,
  parseRdvStatus,
  parseRsvp,
  parseTimestamp,
  parseUserRelation,
  Row,
  requiredString,
  requiredTimestamp,
  stringValue,
  trimmedString,
  type FriendRequestStatus,
  type InviteStatus,
  type ProfileRelation,
  type RdvStatus,
  type Rsvp,
  type UserRelation,
} from "./common";
import { placeLabel } from "./common";
import { parseProfileEvent, type ProfileEvent } from "./socialEvents";

export interface NotificationEntry {
  id: string;
  kind: string;
  title: string;
  body: string | null;
  url: string | null;
  channel: "push" | "email" | "none";
  createdAt: Date;
}

export function parseNotificationEntry(row: Row, now = new Date()): NotificationEntry {
  const channel = row.channel === "push" || row.channel === "email" ? row.channel : "none";
  return {
    id: requiredString(row, "id"),
    kind: requiredString(row, "kind"),
    title: requiredString(row, "title"),
    body: stringValue(row.body),
    url: stringValue(row.url),
    channel,
    createdAt: parseTimestamp(row.created_at) ?? now,
  };
}

export interface Friend {
  friendshipId: string;
  userId: string;
  username: string | null;
  displayName: string;
  accepted: boolean;
  incoming: boolean;
  contactId: string | null;
}

export function parseFriend(row: Row): Friend {
  return {
    friendshipId: requiredString(row, "friendship_id"),
    userId: requiredString(row, "user_id"),
    username: stringValue(row.username),
    displayName: stringValue(row.display_name) ?? "",
    accepted: row.status === "accepted",
    incoming: booleanValue(row.incoming, false),
    contactId: stringValue(row.contact_id),
  };
}

export interface UserSearchResult {
  userId: string;
  username: string;
  displayName: string;
  relation: UserRelation;
}

export function parseUserSearchResult(row: Row): UserSearchResult {
  const username = requiredString(row, "username");
  return {
    userId: requiredString(row, "user_id"),
    username,
    displayName: stringValue(row.display_name) ?? username,
    relation: parseUserRelation(row.relation),
  };
}

export interface FriendRequestResult {
  status: FriendRequestStatus;
  friendshipId: string | null;
  userId: string | null;
  displayName: string | null;
}

export function parseFriendRequestResult(row: Row): FriendRequestResult {
  const allowed: FriendRequestStatus[] = ["sent", "accepted", "already_sent", "already_friends", "self", "not_found"];
  return {
    status: allowed.find((candidate) => candidate === row.status) ?? "not_found",
    friendshipId: stringValue(row.friendship_id),
    userId: stringValue(row.user_id),
    displayName: stringValue(row.display_name),
  };
}

export interface RdvInvitation {
  id: string;
  rdvId: string;
  fromUser: string;
  toUser: string;
  status: InviteStatus;
  toRdvId: string | null;
}

export function parseRdvInvitation(row: Row): RdvInvitation {
  const status = row.status;
  return {
    id: requiredString(row, "id"),
    rdvId: requiredString(row, "rdv_id"),
    fromUser: requiredString(row, "from_user"),
    toUser: requiredString(row, "to_user"),
    status: status === "accepted" || status === "declined" ? status : "pending",
    toRdvId: stringValue(row.to_rdv_id),
  };
}

export interface IncomingInvite {
  id: string;
  rdvId: string;
  toRdvId: string | null;
  fromUser: string;
  fromName: string;
  title: string | null;
  location: string | null;
  appointmentAt: Date;
  rdvStatus: RdvStatus;
}

export function parseIncomingInvite(row: Row): IncomingInvite {
  return {
    id: requiredString(row, "id"),
    rdvId: requiredString(row, "rdv_id"),
    toRdvId: stringValue(row.to_rdv_id),
    fromUser: requiredString(row, "from_user"),
    fromName: stringValue(row.from_name) ?? t("aFriend"),
    title: trimmedString(row.title),
    location: trimmedString(row.location),
    appointmentAt: requiredTimestamp(row, "appointment_at"),
    rdvStatus: parseRdvStatus(row.rdv_status),
  };
}

export interface BlockedUser {
  userId: string;
  name: string;
  username: string | null;
}

export function parseBlockedUser(row: Row): BlockedUser {
  return {
    userId: requiredString(row, "user_id"),
    name: stringValue(row.display_name) ?? "SeeU",
    username: stringValue(row.username),
  };
}

export interface MuteEntry {
  id: string;
  targetUser: string | null;
  userName: string | null;
  username: string | null;
  eventId: string | null;
  eventTitle: string | null;
  eventAt: Date | null;
}

export function parseMuteEntry(row: Row): MuteEntry {
  return {
    id: requiredString(row, "id"),
    targetUser: stringValue(row.target_user),
    userName: stringValue(row.user_name),
    username: stringValue(row.username),
    eventId: stringValue(row.event_id),
    eventTitle: trimmedString(row.event_title),
    eventAt: parseTimestamp(row.event_at),
  };
}

export function muteEntryIsPerson(entry: MuteEntry): boolean {
  return entry.targetUser !== null;
}

export interface UserProfile {
  userId: string;
  username: string;
  displayName: string;
  avatarPath: string | null;
  bio: string | null;
  city: string | null;
  country: string | null;
  relation: ProfileRelation;
  friendshipId: string | null;
  contactId: string | null;
  publicProfile: boolean;
  mutualFriends: number;
  events: ProfileEvent[];
}

export function parseUserProfile(row: Row): UserProfile {
  const username = requiredString(row, "username");
  const events = Array.isArray(row.events) ? row.events.filter((event): event is Row => typeof event === "object" && event !== null && !Array.isArray(event)).map(parseProfileEvent) : [];
  return {
    userId: requiredString(row, "user_id"),
    username,
    displayName: stringValue(row.display_name) ?? username,
    avatarPath: stringValue(row.avatar_path),
    bio: trimmedString(row.bio),
    city: trimmedString(row.city),
    country: trimmedString(row.country),
    relation: parseProfileRelation(row.relation),
    friendshipId: stringValue(row.friendship_id),
    contactId: stringValue(row.contact_id),
    publicProfile: booleanValue(row.public_profile, false),
    mutualFriends: integerValue(row.mutual_friends, 0),
    events,
  };
}

export function userProfileIsMe(profile: UserProfile): boolean {
  return profile.relation === "self";
}

export function userProfileCityLabel(profile: UserProfile): string | null {
  return placeLabel(profile.city, profile.country);
}

export interface NearbyPerson {
  isFriend: boolean;
  userId: string | null;
  username: string | null;
  contactId: string | null;
  name: string;
  city: string | null;
  km: number;
}

export function parseNearbyPerson(row: Row): NearbyPerson {
  const distance = typeof row.km === "number" && Number.isFinite(row.km) ? Math.floor(row.km + 0.5) : 0;
  return {
    isFriend: row.kind === "friend",
    userId: stringValue(row.user_id),
    username: stringValue(row.username),
    contactId: stringValue(row.contact_id),
    name: stringValue(row.name) ?? "SeeU",
    city: trimmedString(row.city),
    km: distance,
  };
}

export type { ProfileRelation };
