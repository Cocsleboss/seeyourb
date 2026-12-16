"use client";

import type { SupabaseClient } from "@supabase/supabase-js";

import { errorMessage, AppError, unwrap } from "@/lib/errors";
import { t } from "@/lib/i18n";
import { avatarShortSide, compressImage, compressPhoto, removeFiles } from "@/lib/images";
import { appVersion } from "@/lib/config";
import { createClient } from "@/lib/supabase/client";
import type {
  Contact,
  ContactInput,
  ContactLite,
  Friend,
  FriendRequestResult,
  IncomingInvite,
  NotificationEntry,
  Photo,
  Profile,
  RdvInput,
  RdvInvitation,
  Rendezvous,
  UserSearchResult,
  FeedEvent,
  Participant,
  LinkedEvent,
  EventGuest,
  EventSlot,
  ChatMessage,
  MuteEntry,
  BlockedUser,
  NearbyPerson,
  UserProfile,
  EventInput,
  Rsvp,
  SlotAnswer,
  ReportReason,
  Row,
} from "@/lib/domain/models";
import {
  parseProfile,
  parseContact,
  parsePhoto,
  parseRendezvous,
  parseFeedEvent,
  parseParticipant,
  parseLinkedEvent,
  parseEventGuest,
  parseEventSlot,
  parseChatMessage,
  parseMuteEntry,
  parseBlockedUser,
  parseNearbyPerson,
  parseUserProfile,
  parseNotificationEntry,
  parseFriend,
  parseUserSearchResult,
  parseFriendRequestResult,
  parseRdvInvitation,
  parseIncomingInvite,
  contactInputToRow,
  rdvInputToRow,
  eventInputToRow,
} from "@/lib/domain/models";
import type { AdSettings, PartnerAd } from "@/lib/domain/ads";
import { defaultAdSettings, parseAdSettings, parsePartnerAd } from "@/lib/domain/ads";

const RDV_SELECT =
  "*, contact_rendezvous(contacts(id, name, photo_path, categories, linked_user_id)), photos(*), " +
  "events(id, organizer_id, visibility, slots_open, description, member_count, going_count, guests_can_invite, link, lat, lng)";
/** Hides invitations I declined (rsvp null = my own rendezvous). */
const NOT_DECLINED = "rsvp.is.null,rsvp.in.(pending,accepted)";

export const PHOTOS_BUCKET = "photos";
export const AVATARS_BUCKET = "avatars";
export const PARTNER_ADS_BUCKET = "partner-ads";



/** The server function isn't deployed yet. */
function notDeployed(error: { code?: string } | null): boolean {
  return error?.code === "PGRST202" || error?.code === "42883";
}

const randomId = (): string => crypto.randomUUID().replaceAll("-", "");

const photoPaths = (row: { storage_path: string; thumb_path: string | null }): string[] =>
  row.thumb_path ? [row.storage_path, row.thumb_path] : [row.storage_path];

export function browserTimezone(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Paris"; } catch { return "Europe/Paris"; }
}

export class Api {
  constructor(private readonly sb: SupabaseClient = createClient()) {}

  async uid(): Promise<string> {
    const { data } = await this.sb.auth.getSession();
    const id = data.session?.user.id;
    if (!id) throw new AppError(t("errSessionExpired"));
    return id;
  }

  async getProfile(): Promise<Profile | null> {
    const id = await this.uid();
    const { data, error } = await this.sb.from("profiles").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? parseProfile(data as Row) : null;
  }

  async ensureProfile(timezone: string, locale: string): Promise<Profile> {
    const { data: sessionData } = await this.sb.auth.getSession();
    const user = sessionData.session?.user;
    if (!user) throw new AppError(t("errSessionExpired"));
    let profile = await this.getProfile();
    if (!profile) {
      const { data, error } = await this.sb.from("profiles").upsert({
        id: user.id, email: user.email, display_name: user.email?.split("@")[0] ?? null, timezone, locale,
      }, { onConflict: "id" }).select("*").single();
      if (error) throw error;
      return parseProfile(data as Row);
    }
    if (profile.timezone !== timezone || profile.locale !== locale || (!profile.email && user.email)) {
      const { data, error } = await this.sb.from("profiles").update({
        timezone, locale, email: profile.email ?? user.email,
      }).eq("id", user.id).select("*").single();
      if (error) throw error;
      profile = parseProfile(data as Row);
    }
    return profile;
  }

  async setMyAvatar(bytes: Blob | null, oldPath?: string | null): Promise<Profile> {
    const uid = await this.uid();
    let path: string | null = null;
    if (bytes) {
      path = `${uid}/${randomId()}.jpg`;
      const jpg = await compressImage(bytes, avatarShortSide);
      const { error } = await this.sb.storage.from(AVATARS_BUCKET).upload(path, jpg, {
        contentType: "image/jpeg", upsert: false,
      });
      if (error) throw error;
    }
    const profile = await this.updateProfile({ avatar_path: path });
    if (oldPath && oldPath !== path) await this.sb.storage.from(AVATARS_BUCKET).remove([oldPath]).catch(() => undefined);
    return profile;
  }

  avatarUrl(path: string): string {
    return this.sb.storage.from(AVATARS_BUCKET).getPublicUrl(path).data.publicUrl;
  }

  async profileAvatars(ids: string[]): Promise<Record<string, string>> {
    if (!ids.length) return {};
    const { data, error } = await this.sb.rpc("profile_avatars", { p_ids: ids });
    if (error) throw error;
    const out: Record<string, string> = {};
    for (const row of (data ?? []) as { user_id: string; avatar_path: string }[]) out[row.user_id] = this.avatarUrl(row.avatar_path);
    return out;
  }

  async updateProfile(patch: Record<string, unknown>): Promise<Profile> {
    const uid = await this.uid();
    const { data, error } = await this.sb.from("profiles").update(patch).eq("id", uid).select("*").single();
    if (error) throw error;
    return parseProfile(data as Row);
  }
  async usernameAvailable(username: string): Promise<boolean> {
    const { data, error } = await this.sb.rpc("username_available", { p_username: username });
    if (error) throw error;
    return data === true;
  }
  async getUserProfile(username: string): Promise<UserProfile | null> {
    const { data, error } = await this.sb.rpc("get_user_profile", { p_username: username });
    if (error) throw error;
    return data ? parseUserProfile(data as Row) : null;
  }
  async getPublicProfile(username: string): Promise<Record<string, unknown> | null> {
    const { data, error } = await this.sb.rpc("get_public_profile", { p_username: username });
    if (error) throw error;
    return data as Record<string, unknown> | null;
  }
  async touchSession(): Promise<void> {
    const { error } = await this.sb.rpc("touch_session", { p_platform: "web", p_version: appVersion });
    if (error) throw error;
  }

  async listContacts(): Promise<Contact[]> {
    const { data, error } = await this.sb.from("contacts").select("*").order("name");
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseContact);
  }
  async getContact(id: string): Promise<Contact | null> {
    const { data, error } = await this.sb.from("contacts").select("*").eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? parseContact(data as Row) : null;
  }
  async createContact(input: ContactInput): Promise<Contact> {
    const uid = await this.uid();
    const { data, error } = await this.sb.from("contacts").insert({ ...contactInputToRow(input), user_id: uid }).select("*").single();
    if (error) throw error;
    return parseContact(data as Row);
  }
  async createContacts(inputs: ContactInput[]): Promise<number> {
    const uid = await this.uid();
    let created = 0;
    for (let i = 0; i < inputs.length; i += 100) {
      const batch = inputs.slice(i, i + 100).map((input) => ({ ...contactInputToRow(input), user_id: uid }));
      const { error } = await this.sb.from("contacts").insert(batch);
      if (error) {
        if (created > 0) throw new AppError(t("errContactsAddedBeforeError", { n: created, error: errorMessage(error) }));
        throw error;
      }
      created += batch.length;
    }
    return created;
  }
  async updateContact(id: string, patch: Record<string, unknown>): Promise<Contact> {
    const { data, error } = await this.sb.from("contacts").update(patch).eq("id", id).select("*").single();
    if (error) throw error;
    return parseContact(data as Row);
  }
  /**
   * Deletes the contact, its picture and the photos attached to it. Rendezvous whose only
   * participant is this contact go away with it (links and photos cascade in the database).
   */
  async deleteContact(contact: Contact): Promise<void> {
    const photos = unwrap(await this.sb.from("photos").select("storage_path, thumb_path").eq("contact_id", contact.id));
    const links = unwrap(await this.sb.from("contact_rendezvous").select("rendezvous_id").eq("contact_id", contact.id));
    const rdvIds = links.map((l) => l.rendezvous_id as string);
    const paths = photos.flatMap(photoPaths);
    if (contact.photoPath) paths.push(contact.photoPath);
    if (rdvIds.length) {
      const others = unwrap(
        await this.sb.from("contact_rendezvous").select("rendezvous_id").in("rendezvous_id", rdvIds).neq("contact_id", contact.id),
      );
      const shared = new Set(others.map((o) => o.rendezvous_id as string));
      const orphan = rdvIds.filter((id) => !shared.has(id));
      if (orphan.length) {
        const rdvPhotos = unwrap(await this.sb.from("photos").select("storage_path, thumb_path").in("rendezvous_id", orphan));
        paths.push(...rdvPhotos.flatMap(photoPaths));
        const { error } = await this.sb.from("rendezvous").delete().in("id", orphan);
        if (error) throw error;
      }
    }
    const { error } = await this.sb.from("contacts").delete().eq("id", contact.id);
    if (error) throw error;
    await removeFiles(paths);
  }
  async setContactPhoto(contact: Contact, file: Blob | null): Promise<Contact> {
    const newPath = file ? await this.uploadImage(await compressImage(file, avatarShortSide)) : null;
    const updated = await this.updateContact(contact.id, { photo_path: newPath });
    if (contact.photoPath && contact.photoPath !== newPath) await removeFiles([contact.photoPath]);
    return updated;
  }
  snoozeContact(id: string, until: string): Promise<Contact> { return this.updateContact(id, { snooze_until: until }); }
  setSeeSoon(id: string, value: boolean): Promise<Contact> { return this.updateContact(id, { see_soon: value }); }
  async logMeeting(contactIds: string[], day: Date, notes?: string): Promise<Rendezvous> {
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 12);
    return this.createRdv({ appointmentAt: at, status: "valide", notes: notes ?? null }, contactIds);
  }

  async listPlannedRdv(): Promise<Rendezvous[]> {
    const { data, error } = await this.sb.from("rendezvous").select(RDV_SELECT).eq("status", "planifie").or(NOT_DECLINED).order("appointment_at");
    if (error) throw error;
    return (((data ?? []) as unknown) as Row[]).map((row) => parseRendezvous(row));
  }
  async listHistory(limit = 200): Promise<Rendezvous[]> {
    const { data, error } = await this.sb.from("rendezvous").select(RDV_SELECT).in("status", ["valide", "annule"]).or(NOT_DECLINED).order("appointment_at", { ascending: false }).limit(limit);
    if (error) throw error;
    return (((data ?? []) as unknown) as Row[]).map((row) => parseRendezvous(row));
  }
  async listHistoryBetween(from: Date, to: Date): Promise<Rendezvous[]> {
    const { data, error } = await this.sb.from("rendezvous").select(RDV_SELECT).in("status", ["valide", "annule"]).or(NOT_DECLINED).gte("appointment_at", from.toISOString()).lt("appointment_at", to.toISOString()).order("appointment_at");
    if (error) throw error;
    return (((data ?? []) as unknown) as Row[]).map((row) => parseRendezvous(row));
  }
  async listRdvForContact(contactId: string): Promise<Rendezvous[]> {
    const { data: links, error: linkError } = await this.sb.from("contact_rendezvous").select("rendezvous_id").eq("contact_id", contactId);
    if (linkError) throw linkError;
    const ids = ((links ?? []) as { rendezvous_id: string }[]).map((row) => row.rendezvous_id);
    if (!ids.length) return [];
    const { data, error } = await this.sb.from("rendezvous").select(RDV_SELECT).in("id", ids).order("appointment_at", { ascending: false });
    if (error) throw error;
    return (((data ?? []) as unknown) as Row[]).map((row) => parseRendezvous(row));
  }
  async getRdv(id: string): Promise<Rendezvous | null> {
    const { data, error } = await this.sb.from("rendezvous").select(RDV_SELECT).eq("id", id).maybeSingle();
    if (error) throw error;
    return data ? parseRendezvous(data as unknown as Row) : null;
  }
  async createRdv(input: RdvInput, contactIds: string[]): Promise<Rendezvous> {
    const uid = await this.uid();
    const { data, error } = await this.sb.from("rendezvous").insert({ ...rdvInputToRow(input), user_id: uid }).select("id").single();
    if (error) throw error;
    const id = (data as { id: string }).id;
    const unique = [...new Set(contactIds)];
    if (unique.length) {
      const { error: linkError } = await this.sb.from("contact_rendezvous").insert(unique.map((contact_id) => ({ contact_id, rendezvous_id: id, user_id: uid })));
      if (linkError) {
        await this.sb.from("rendezvous").delete().eq("id", id);
        throw linkError;
      }
    }
    const rdv = await this.getRdv(id);
    if (!rdv) throw new AppError(t("errRdvNotFound"));
    return rdv;
  }
  async updateRdv(id: string, patch: Record<string, unknown>, contactIds?: string[]): Promise<Rendezvous> {
    if (Object.keys(patch).length) {
      const { error } = await this.sb.from("rendezvous").update(patch).eq("id", id);
      if (error) throw error;
    }
    if (contactIds !== undefined) {
      const uid = await this.uid();
      const { data: links, error: linkError } = await this.sb.from("contact_rendezvous").select("contact_id").eq("rendezvous_id", id);
      if (linkError) throw linkError;
      const existing = new Set(((links ?? []) as { contact_id: string }[]).map((row) => row.contact_id));
      const wanted = new Set(contactIds);
      const toRemove = [...existing].filter((contactId) => !wanted.has(contactId));
      const toAdd = [...wanted].filter((contactId) => !existing.has(contactId));
      if (toRemove.length) {
        const { error } = await this.sb.from("contact_rendezvous").delete().eq("rendezvous_id", id).in("contact_id", toRemove);
        if (error) throw error;
      }
      if (toAdd.length) {
        const { error } = await this.sb.from("contact_rendezvous").insert(toAdd.map((contact_id) => ({ contact_id, rendezvous_id: id, user_id: uid })));
        if (error) throw error;
      }
    }
    const rdv = await this.getRdv(id);
    if (!rdv) throw new AppError(t("errRdvNotFound"));
    return rdv;
  }
  setRdvStatus(id: string, status: "planifie" | "valide" | "annule"): Promise<Rendezvous> {
    return this.updateRdv(id, { status });
  }

  async saveEvent(input: EventInput): Promise<string> {
    const payload = eventInputToRow(input);
    const { data, error } = await this.sb.rpc("save_event", { p: payload });
    if (error) throw error;
    return data as string;
  }
  async joinEvent(eventId: string, answer: Rsvp): Promise<string | null> {
    const { data, error } = await this.sb.rpc("join_event", { p_event: eventId, p_status: answer });
    if (error) throw error;
    return data as string | null;
  }
  async createEventLink(eventId: string, renew = false): Promise<string> {
    const { data, error } = await this.sb.rpc("create_event_link", { p_event: eventId, p_new: renew });
    if (error) throw error;
    return data as string;
  }
  async myEventLink(eventId: string): Promise<string | null> {
    const { data, error } = await this.sb.rpc("get_my_event_link", { p_event: eventId });
    if (error) throw error;
    return data as string | null;
  }
  async revokeEventLink(eventId: string, all = false): Promise<void> {
    const { error } = await this.sb.rpc("revoke_event_link", { p_event: eventId, p_all: all });
    if (error) throw error;
  }
  async eventByLink(token: string): Promise<LinkedEvent | null> {
    const { data, error } = await this.sb.rpc("get_event_by_link", { p_token: token });
    if (error) throw error;
    return data ? parseLinkedEvent(data as Row) : null;
  }
  async joinByLink(token: string, answer: Rsvp): Promise<string> {
    const { data, error } = await this.sb.rpc("join_event_by_link", { p_token: token, p_status: answer });
    if (error) throw error;
    return data as string;
  }
  async removeEventMember(eventId: string, userId: string): Promise<void> {
    const { error } = await this.sb.rpc("remove_event_member", { p_event: eventId, p_user: userId });
    if (error) throw error;
  }
  async canCreatePublicEvents(): Promise<boolean> {
    const { data, error } = await this.sb.rpc("can_create_public_events");
    if (error) throw error;
    return data === true;
  }
  async listFeed(scope: "contacts" | "public", query?: string, after?: FeedEvent, limit = 30): Promise<FeedEvent[]> {
    const { data, error } = await this.sb.rpc("list_feed_events", {
      p_scope: scope, p_query: query?.trim() ? query.trim() : null, p_limit: limit,
      p_after_at: after?.appointmentAt.toISOString() ?? null, p_after_id: after?.id ?? null,
    });
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseFeedEvent);
  }
  async getEvent(eventId: string): Promise<FeedEvent | null> {
    const { data, error } = await this.sb.rpc("get_event", { p_event: eventId });
    if (error) throw error;
    const rows = (data ?? []) as Row[];
    return rows[0] ? parseFeedEvent(rows[0]) : null;
  }
  async listParticipants(eventId: string): Promise<Participant[]> {
    const { data, error } = await this.sb.rpc("list_event_participants", { p_event: eventId });
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseParticipant);
  }
  async listGuests(eventId: string): Promise<EventGuest[]> {
    const { data, error } = await this.sb.rpc("list_event_guests", { p_event: eventId });
    if (notDeployed(error)) return [];
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseEventGuest);
  }
  async listSlots(eventId: string): Promise<EventSlot[]> {
    const { data, error } = await this.sb.rpc("list_event_slots", { p_event: eventId });
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseEventSlot);
  }
  async voteSlot(slotId: string, answer: SlotAnswer | null): Promise<void> {
    const { error } = await this.sb.rpc("vote_slot", { p_slot: slotId, p_answer: answer });
    if (error) throw error;
  }
  async submitAvailability(eventId: string, answers: Record<string, SlotAnswer>): Promise<Rsvp | null> {
    const { data, error } = await this.sb.rpc("submit_availability", {
      p_event: eventId,
      p_votes: Object.entries(answers).map(([slot, answer]) => ({ slot, answer })),
    });
    if (error) throw error;
    return data as Rsvp | null;
  }
  async chooseSlot(slotId: string): Promise<void> {
    const { error } = await this.sb.rpc("choose_event_slot", { p_slot: slotId });
    if (error) throw error;
  }
  async setShowOnProfile(rdvId: string, show: boolean): Promise<void> {
    const { error } = await this.sb.from("rendezvous").update({ show_on_profile: show }).eq("id", rdvId);
    if (error) throw error;
  }
  async peopleNear(lat: number, lng: number, eventId?: string): Promise<NearbyPerson[]> {
    const { data, error } = await this.sb.rpc("people_near", { p_lat: lat, p_lng: lng, p_event: eventId ?? null });
    if (notDeployed(error)) return [];
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseNearbyPerson);
  }

  async listMessages(eventId: string, before?: Date, limit = 50): Promise<ChatMessage[]> {
    const { data, error } = await this.sb.rpc("list_event_messages", {
      p_event: eventId, p_before: before?.toISOString() ?? null, p_limit: limit,
    });
    if (error) throw error;
    return ((data ?? []) as Row[]).map((row) => parseChatMessage(row));
  }
  async sendMessage(eventId: string, body: string): Promise<void> {
    const uid = await this.uid();
    const { error } = await this.sb.from("event_messages").insert({ event_id: eventId, user_id: uid, body: body.trim() });
    if (error) throw error;
  }
  async deleteMessage(id: string): Promise<void> {
    const { error } = await this.sb.from("event_messages").delete().eq("id", id);
    if (error) throw error;
  }
  async markChatRead(rdvId: string): Promise<void> {
    const { error } = await this.sb.from("rendezvous").update({ chat_read_at: new Date().toISOString() }).eq("id", rdvId);
    if (error) throw error;
  }
  watchMessages(eventId: string, onInsert: (row: Record<string, unknown>) => void, onDelete: (id: string) => void): () => void {
    const channel = this.sb.channel(`event-chat:${eventId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "event_messages", filter: `event_id=eq.${eventId}` },
        (payload) => onInsert(payload.new as Record<string, unknown>))
      .on("postgres_changes", { event: "DELETE", schema: "public", table: "event_messages" },
        (payload) => { const id = (payload.old as Record<string, unknown>).id; if (typeof id === "string") onDelete(id); })
      .subscribe();
    return () => { void this.sb.removeChannel(channel); };
  }

  async muteUser(userId: string): Promise<void> {
    const uid = await this.uid();
    const { error } = await this.sb.from("user_mutes").upsert({ user_id: uid, target_user: userId }, { onConflict: "user_id,target_user", ignoreDuplicates: true });
    if (error) throw error;
  }
  async unmuteUser(userId: string): Promise<void> {
    const uid = await this.uid();
    const { error } = await this.sb.from("user_mutes").delete().eq("user_id", uid).eq("target_user", userId);
    if (error) throw error;
  }
  async muteEvent(eventId: string): Promise<void> {
    const uid = await this.uid();
    const { error } = await this.sb.from("user_mutes").upsert({ user_id: uid, event_id: eventId }, { onConflict: "user_id,event_id", ignoreDuplicates: true });
    if (error) throw error;
  }
  async unmuteEvent(eventId: string): Promise<void> {
    const uid = await this.uid();
    const { error } = await this.sb.from("user_mutes").delete().eq("user_id", uid).eq("event_id", eventId);
    if (error) throw error;
  }
  async deleteMute(id: string): Promise<void> {
    const { error } = await this.sb.from("user_mutes").delete().eq("id", id);
    if (error) throw error;
  }
  async listMutes(): Promise<MuteEntry[]> {
    const { data, error } = await this.sb.rpc("list_mutes");
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseMuteEntry);
  }
  async blockUser(userId: string): Promise<void> {
    const { error } = await this.sb.rpc("block_user", { p_user: userId });
    if (error) throw error;
  }
  async report(reason: ReportReason, options: { comment?: string; userId?: string; eventId?: string; photoId?: string; messageId?: string } = {}): Promise<void> {
    const comment = options.comment?.trim();
    const { error } = await this.sb.rpc("report_content", {
      p_reason: reason, p_comment: comment || null, p_user: options.userId ?? null,
      p_event: options.eventId ?? null, p_photo: options.photoId ?? null, p_message: options.messageId ?? null,
    });
    if (error) throw error;
  }
  async unblockUser(userId: string): Promise<void> {
    const { error } = await this.sb.rpc("unblock_user", { p_user: userId });
    if (error) throw error;
  }
  async listBlocked(): Promise<BlockedUser[]> {
    const { data, error } = await this.sb.rpc("list_blocked_users");
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseBlockedUser);
  }
  async setRdvNotes(rdvId: string, notes: string): Promise<void> {
    const clean = notes.trim();
    const { error } = await this.sb.from("rendezvous").update({ notes: clean || null }).eq("id", rdvId);
    if (error) throw error;
  }
  async addContactsToRdv(rdvId: string, contactIds: string[]): Promise<void> {
    if (!contactIds.length) return;
    const uid = await this.uid();
    const { error } = await this.sb.from("contact_rendezvous").upsert(
      [...new Set(contactIds)].map((contact_id) => ({ contact_id, rendezvous_id: rdvId, user_id: uid })),
      { onConflict: "contact_id,rendezvous_id", ignoreDuplicates: true },
    );
    if (error) throw error;
  }
  async deleteRdv(rdv: Rendezvous): Promise<void> {
    const isShared = rdv.event !== null && (rdv.event.memberCount > 1 || rdv.event.visibility !== "private");
    const isOrganizer = rdv.event === null || rdv.event.organizerId === rdv.userId;
    if (isOrganizer && isShared && rdv.status === "planifie") {
      const { error } = await this.sb.from("rendezvous").update({ status: "annule" }).eq("id", rdv.id);
      if (error) throw error;
    }
    const { error } = await this.sb.from("rendezvous").delete().eq("id", rdv.id);
    if (error) throw error;
    await removeFiles(rdv.photos.flatMap((photo) => [photo.storagePath, ...(photo.thumbPath ? [photo.thumbPath] : [])]));
  }

  async uploadImage(bytes: Blob, path?: string): Promise<string> {
    const uid = await this.uid();
    const finalPath = path ?? `${uid}/${randomId()}.jpg`;
    const { error } = await this.sb.storage.from(PHOTOS_BUCKET).upload(finalPath, bytes, { contentType: "image/jpeg", upsert: false });
    if (error) throw error;
    return finalPath;
  }

  async adSettings(): Promise<AdSettings> {
    const { data, error } = await this.sb.rpc("get_ad_settings");
    if (error) throw error;
    return data ? parseAdSettings(data as Row) : defaultAdSettings;
  }
  async partnerAdsNear(lat?: number, lng?: number, placement = "feed", limit = 10): Promise<PartnerAd[]> {
    const { data, error } = await this.sb.rpc("partner_ads_near", { p_lat: lat ?? null, p_lng: lng ?? null, p_placement: placement, p_limit: limit });
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parsePartnerAd);
  }
  async partnerAdsSearch(options: { lat?: number; lng?: number; query?: string; category?: string; limit?: number; offset?: number } = {}): Promise<PartnerAd[]> {
    const { data, error } = await this.sb.rpc("partner_ads_search", {
      p_lat: options.lat ?? null, p_lng: options.lng ?? null, p_query: options.query ?? null,
      p_category: options.category ?? null, p_limit: options.limit ?? 30, p_offset: options.offset ?? 0,
    });
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parsePartnerAd);
  }
  async getPartnerAd(id: string, lat?: number, lng?: number): Promise<PartnerAd | null> {
    const { data, error } = await this.sb.rpc("get_partner_ad", { p_id: id, p_lat: lat ?? null, p_lng: lng ?? null });
    if (error) throw error;
    return data ? parsePartnerAd(data as Row) : null;
  }
  async trackAd(adId: string, kind: string): Promise<void> {
    const { error } = await this.sb.rpc("track_ad", { p_ad: adId, p_kind: kind });
    if (error) throw error;
  }
  partnerAdImageUrl(path: string): string {
    return this.sb.storage.from(PARTNER_ADS_BUCKET).getPublicUrl(path).data.publicUrl;
  }

  async listPhotosForContact(contactId: string): Promise<Photo[]> {
    const { data: direct, error } = await this.sb.from("photos").select("*").eq("contact_id", contactId);
    if (error) throw error;
    const { data: links, error: linkError } = await this.sb.from("contact_rendezvous").select("rendezvous_id").eq("contact_id", contactId);
    if (linkError) throw linkError;
    const ids = ((links ?? []) as { rendezvous_id: string }[]).map((row) => row.rendezvous_id);
    const all = new Map<string, Photo>();
    for (const photo of ((direct ?? []) as Row[]).map((row) => parsePhoto(row))) all.set(photo.id, photo);
    if (ids.length) {
      const { data: viaRdv, error: rdvError } = await this.sb.from("photos").select("*").in("rendezvous_id", ids);
      if (rdvError) throw rdvError;
      for (const photo of ((viaRdv ?? []) as Row[]).map((row) => parsePhoto(row))) all.set(photo.id, photo);
      const { data: sharedRdv } = await this.sb.from("rendezvous").select("id").in("id", ids).not("event_id", "is", null);
      const lists = await Promise.all(((sharedRdv ?? []) as { id: string }[]).map((row) => this.listSharedPhotosForRdv(row.id).catch(() => [])));
      for (const photo of lists.flat()) all.set(photo.id, photo);
    }
    return [...all.values()].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
  async listSharedPhotosForRdv(rdvId: string): Promise<Photo[]> {
    const { data, error } = await this.sb.rpc("list_shared_rdv_photos", { p_rdv: rdvId });
    if (error) throw error;
    return ((data ?? []) as Row[]).map((row) => parsePhoto(row));
  }
  /** Compresses (720 px + 256 px thumbnail), uploads both, then records the photo. */
  async addPhoto(raw: Blob, contactId?: string | null, rdvId?: string | null): Promise<Photo> {
    const uid = await this.uid();
    const { full, thumb } = await compressPhoto(raw);
    const id = randomId();
    const path = await this.uploadImage(full, `${uid}/${id}.jpg`);
    const thumbPath = `${uid}/${id}_t.jpg`;
    try {
      await this.uploadImage(thumb, thumbPath);
      const { data, error } = await this.sb.from("photos").insert({
        user_id: uid, contact_id: contactId ?? null, rendezvous_id: rdvId ?? null,
        storage_path: path, thumb_path: thumbPath,
      }).select("*").single();
      if (error) throw error;
      return parsePhoto(data as Row);
    } catch (error) {
      await removeFiles([path, thumbPath]);
      throw error;
    }
  }
  async deletePhoto(photo: Photo): Promise<void> {
    const { error } = await this.sb.from("photos").delete().eq("id", photo.id);
    if (error) throw error;
    await removeFiles([photo.storagePath, ...(photo.thumbPath ? [photo.thumbPath] : [])]);
  }

  async listFriends(): Promise<Friend[]> {
    const { data, error } = await this.sb.rpc("list_friends");
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseFriend);
  }
  async searchUsers(query: string): Promise<UserSearchResult[]> {
    const { data, error } = await this.sb.rpc("search_users", { p_query: query });
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseUserSearchResult);
  }
  async sendFriendRequest(username: string, contactId?: string): Promise<FriendRequestResult> {
    const { data, error } = await this.sb.rpc("send_friend_request", { p_username: username.trim(), ...(contactId ? { p_contact: contactId } : {}) });
    if (error) throw error;
    return parseFriendRequestResult(data as Row);
  }
  async respondFriendRequest(friendshipId: string, accept: boolean): Promise<void> {
    const { error } = await this.sb.rpc("respond_friend_request", { p_id: friendshipId, p_accept: accept });
    if (error) throw error;
  }
  async removeFriend(friendshipId: string): Promise<void> {
    const { error } = await this.sb.from("friendships").delete().eq("id", friendshipId);
    if (error) throw error;
  }
  async linkFriendToContact(friendUserId: string, contactId: string): Promise<Contact> {
    const { error: firstError } = await this.sb.from("contacts").update({ linked_user_id: null }).eq("linked_user_id", friendUserId).neq("id", contactId);
    if (firstError) throw firstError;
    const { data, error } = await this.sb.from("contacts").update({ linked_user_id: friendUserId }).eq("id", contactId).select("*").single();
    if (error) throw error;
    return parseContact(data as Row);
  }
  async unlinkFriend(friendUserId: string): Promise<void> {
    const { error } = await this.sb.from("contacts").update({ linked_user_id: null }).eq("linked_user_id", friendUserId);
    if (error) throw error;
  }
  async sendWave(friendUserId: string): Promise<void> {
    const { error } = await this.sb.rpc("send_wave", { p_to: friendUserId });
    if (error) throw error;
  }

  async sendRdvInvite(rdvId: string, friendUserId: string): Promise<void> {
    const { error } = await this.sb.rpc("send_rdv_invite", { p_rdv: rdvId, p_to: friendUserId });
    if (error) throw error;
  }
  async listInvitesForRdv(rdvId: string): Promise<RdvInvitation[]> {
    const { data, error } = await this.sb.from("rdv_invitations").select("*").or(`rdv_id.eq.${rdvId},to_rdv_id.eq.${rdvId}`);
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseRdvInvitation);
  }
  async cancelRdvInvite(inviteId: string): Promise<void> {
    const { error } = await this.sb.from("rdv_invitations").delete().eq("id", inviteId);
    if (error) throw error;
  }
  async listIncomingInvites(): Promise<IncomingInvite[]> {
    const { data, error } = await this.sb.rpc("list_rdv_invites");
    if (error) throw error;
    return ((data ?? []) as Row[]).map(parseIncomingInvite);
  }
  async respondRdvInvite(inviteId: string, answer: Rsvp): Promise<string | null> {
    const { data, error } = await this.sb.rpc("respond_rdv_invite", { p_invite: inviteId, p_status: answer });
    if (error) throw error;
    return data as string | null;
  }

  async listNotifications(limit = 10): Promise<NotificationEntry[]> {
    const { data, error } = await this.sb.from("notifications").select("*").not("title", "is", null).order("created_at", { ascending: false }).limit(limit);
    if (error) throw error;
    return ((data ?? []) as Row[]).map((row) => parseNotificationEntry(row));
  }
  async registerDevice(token: string): Promise<void> {
    const { error } = await this.sb.rpc("register_device", { p_token: token, p_platform: "web" });
    if (error) throw error;
  }
  async unregisterDevice(token: string): Promise<void> {
    const { error } = await this.sb.from("device_tokens").delete().eq("token", token);
    if (error) throw error;
  }
  async sendTestNotification(): Promise<void> {
    const { error } = await this.sb.rpc("send_test_notification");
    if (error) throw error;
  }

  async exportData(): Promise<Record<string, unknown>> {
    const uid = await this.uid();
    const { data: session } = await this.sb.auth.getSession();
    const [profile, contacts, rendezvous, links, photos] = await Promise.all([
      this.sb.from("profiles").select("*").eq("id", uid).maybeSingle(),
      this.sb.from("contacts").select("*").order("name"),
      this.sb.from("rendezvous").select("*").order("appointment_at"),
      this.sb.from("contact_rendezvous").select("contact_id, rendezvous_id"),
      this.sb.from("photos").select("*"),
    ]);
    return {
      exported_at: new Date().toISOString(), app: "SeeU",
      user: { id: uid, email: session.session?.user.email ?? null },
      profile: unwrap(profile), contacts: unwrap(contacts), rendezvous: unwrap(rendezvous),
      contact_rendezvous: unwrap(links), photos: unwrap(photos),
    };
  }
  async deleteAccount(): Promise<void> {
    const { data, error } = await this.sb.functions.invoke("delete-account", { method: "POST" });
    if (error) throw error;
    if (data === null) throw new AppError(t("errDeleteAccountFailed"));
    await this.sb.auth.signOut();
  }

  async signOut(): Promise<void> {
    const { error } = await this.sb.auth.signOut();
    if (error) throw error;
  }
}

export const api = new Api();
