"use client";

import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";

import { api } from "@/lib/data/api";
import { getSignedUrl } from "@/lib/images";
import { parseChatMessage, type Rendezvous, type Row } from "@/lib/domain/models";

export const dataKeys = {
  all: ["seeu"] as const,
  profile: () => [...dataKeys.all, "profile"] as const,
  contacts: () => [...dataKeys.all, "contacts"] as const,
  plannedRdv: () => [...dataKeys.all, "planned-rdv"] as const,
  history: () => [...dataKeys.all, "history"] as const,
  historyMonth: (month: string) => [...dataKeys.history(), "month", month] as const,
  historyDay: (day: string) => [...dataKeys.history(), "day", day] as const,
  rdv: (id: string) => [...dataKeys.all, "rdv", id] as const,
  contactRdvs: (id: string) => [...dataKeys.all, "contact-rdvs", id] as const,
  contactPhotos: (id: string) => [...dataKeys.all, "contact-photos", id] as const,
  sharedRdvPhotos: (id: string) => [...dataKeys.all, "shared-rdv-photos", id] as const,
  rdvInvites: (id: string) => [...dataKeys.all, "rdv-invites", id] as const,
  friends: () => [...dataKeys.all, "friends"] as const,
  incomingInvites: () => [...dataKeys.all, "incoming-invites"] as const,
  notifications: () => [...dataKeys.all, "notifications"] as const,
  feed: (scope: string, query?: string) => [...dataKeys.all, "feed", scope, query?.trim() ?? ""] as const,
  event: (id: string) => [...dataKeys.all, "event", id] as const,
  participants: (id: string) => [...dataKeys.all, "participants", id] as const,
  eventGuests: (id: string) => [...dataKeys.all, "event-guests", id] as const,
  slots: (id: string) => [...dataKeys.all, "slots", id] as const,
  messages: (id: string) => [...dataKeys.all, "messages", id] as const,
  canCreatePublic: () => [...dataKeys.all, "can-create-public"] as const,
  mutes: () => [...dataKeys.all, "mutes"] as const,
  blocked: () => [...dataKeys.all, "blocked"] as const,
  userProfile: (username: string) => [...dataKeys.all, "user-profile", username] as const,
  friendCity: (userId: string) => [...dataKeys.all, "friend-city", userId] as const,
  peopleNear: (lat: number, lng: number, eventId?: string) => [...dataKeys.all, "people-near", lat, lng, eventId ?? null] as const,
  signedUrl: (path: string) => [...dataKeys.all, "signed-url", path] as const,
  avatar: (id: string) => [...dataKeys.all, "avatar", id] as const,
  avatars: () => [...dataKeys.all, "avatar"] as const,
  publicProfile: (username: string) => [...dataKeys.all, "public-profile", username] as const,
  adSettings: () => [...dataKeys.all, "ad-settings"] as const,
  partnerAd: (id: string) => [...dataKeys.all, "partner-ad", id] as const,
  partnerAdsSearch: (lat: number | null, lng: number | null, query: string | null, category: string | null, limit: number, offset: number) =>
    [...dataKeys.all, "partner-ads-search", lat, lng, query, category, limit, offset] as const,
  partnerAdsNear: (lat: number | null, lng: number | null, placement: string, limit: number) =>
    [...dataKeys.all, "partner-ads-near", lat, lng, placement, limit] as const,
};

export function refreshData(queryClient: QueryClient): Promise<void> {
  // Signed URLs, pictures and ads have their own lifetime.
  const own = new Set(["signed-url", "avatar", "ad-settings", "partner-ad", "partner-ads-near", "partner-ads-search"]);
  return queryClient.invalidateQueries({ queryKey: dataKeys.all, predicate: (q) => !own.has(String(q.queryKey[1])) });
}

async function invalidate(queryClient: QueryClient, keys: readonly (readonly unknown[])[]) {
  await Promise.all(keys.map((key) => queryClient.invalidateQueries({ queryKey: key })));
}

export function refreshProfileData(queryClient: QueryClient): Promise<void> {
  return invalidate(queryClient, [dataKeys.profile(), dataKeys.avatars()]);
}

export function refreshContactData(queryClient: QueryClient): Promise<void> {
  return refreshData(queryClient);
}

export function refreshRdvData(queryClient: QueryClient): Promise<void> {
  return refreshData(queryClient);
}

export function refreshFriendData(queryClient: QueryClient): Promise<void> {
  return refreshData(queryClient);
}

/** An event shows up in the agenda, the lists, its own page and the contacts': refresh them all. */
export function refreshEventData(queryClient: QueryClient): Promise<void> {
  return refreshData(queryClient);
}

export function refreshChatData(queryClient: QueryClient, eventId: string, rdvId?: string): Promise<void> {
  return invalidate(queryClient, [
    dataKeys.messages(eventId),
    ...(rdvId ? [dataKeys.rdv(rdvId)] : []),
  ]);
}

export function useProfile() {
  return useQuery({ queryKey: dataKeys.profile(), queryFn: () => api.getProfile(), staleTime: 30_000 });
}
export function useUsernameAvailable(username: string, enabled = true) {
  return useQuery({
    queryKey: [...dataKeys.all, "username-available", username],
    queryFn: () => api.usernameAvailable(username),
    enabled: enabled && username.length >= 3,
    staleTime: 30_000,
  });
}
export function useContacts() {
  return useQuery({ queryKey: dataKeys.contacts(), queryFn: () => api.listContacts(), staleTime: 30_000 });
}
export function useContact(id: string) {
  return useQuery({
    queryKey: dataKeys.contacts(),
    queryFn: () => api.listContacts(),
    staleTime: 30_000,
    select: (contacts) => contacts.find((contact) => contact.id === id) ?? null,
  });
}
export function usePlannedRdv() {
  return useQuery({ queryKey: dataKeys.plannedRdv(), queryFn: () => api.listPlannedRdv(), staleTime: 15_000 });
}
export function useHistory(limit = 200) {
  return useQuery({ queryKey: dataKeys.history(), queryFn: () => api.listHistory(limit), staleTime: 30_000 });
}
export function useHistoryMonth(month: Date) {
  const key = `${month.getFullYear()}-${month.getMonth() + 1}`;
  const from = new Date(month.getFullYear(), month.getMonth(), 1);
  const to = new Date(month.getFullYear(), month.getMonth() + 1, 1);
  return useQuery({ queryKey: dataKeys.historyMonth(key), queryFn: () => api.listHistoryBetween(from, to), staleTime: 30_000 });
}
export function useHistoryDay(day: Date) {
  const key = `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`;
  const from = new Date(day.getFullYear(), day.getMonth(), day.getDate());
  const to = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
  return useQuery({ queryKey: dataKeys.historyDay(key), queryFn: () => api.listHistoryBetween(from, to), staleTime: 30_000 });
}
export function useRdv(id: string | null) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: dataKeys.rdv(id ?? ""),
    enabled: Boolean(id),
    staleTime: 15_000,
    queryFn: () => api.getRdv(id as string),
    // Shown at once from the lists while the fresh one loads.
    placeholderData: () =>
      [dataKeys.plannedRdv(), dataKeys.history()]
        .flatMap((key) => queryClient.getQueryData<Rendezvous[]>(key) ?? [])
        .find((rdv) => rdv.id === id),
  });
}
export function useContactRdvs(id: string) {
  return useQuery({ queryKey: dataKeys.contactRdvs(id), queryFn: () => api.listRdvForContact(id), enabled: Boolean(id) });
}
export function useContactPhotos(id: string) {
  return useQuery({ queryKey: dataKeys.contactPhotos(id), queryFn: () => api.listPhotosForContact(id), enabled: Boolean(id) });
}
export function useSharedRdvPhotos(id: string) {
  return useQuery({ queryKey: dataKeys.sharedRdvPhotos(id), queryFn: () => api.listSharedPhotosForRdv(id), enabled: Boolean(id) });
}
export function useRdvInvites(id: string) {
  return useQuery({ queryKey: dataKeys.rdvInvites(id), queryFn: () => api.listInvitesForRdv(id), enabled: Boolean(id) });
}
export function useFriends() {
  return useQuery({ queryKey: dataKeys.friends(), queryFn: () => api.listFriends(), staleTime: 30_000 });
}
export function useIncomingInvites() {
  return useQuery({ queryKey: dataKeys.incomingInvites(), queryFn: () => api.listIncomingInvites(), staleTime: 15_000 });
}
export function useNotifications(limit = 10) {
  return useQuery({ queryKey: dataKeys.notifications(), queryFn: () => api.listNotifications(limit), staleTime: 30_000 });
}
export function useFeed(scope: "contacts" | "public", query?: string) {
  return useQuery({ queryKey: dataKeys.feed(scope, query), queryFn: () => api.listFeed(scope, query), staleTime: 15_000 });
}
export function useEvent(id: string) {
  return useQuery({ queryKey: dataKeys.event(id), queryFn: () => api.getEvent(id), enabled: Boolean(id) });
}
export function useParticipants(id: string) {
  return useQuery({ queryKey: dataKeys.participants(id), queryFn: () => api.listParticipants(id), enabled: Boolean(id) });
}
export function useEventGuests(id: string) {
  return useQuery({ queryKey: dataKeys.eventGuests(id), queryFn: () => api.listGuests(id), enabled: Boolean(id) });
}
export function useEventSlots(id: string) {
  return useQuery({ queryKey: dataKeys.slots(id), queryFn: () => api.listSlots(id), enabled: Boolean(id) });
}
export function useChatMessages(id: string, limit = 50) {
  return useQuery({ queryKey: dataKeys.messages(id), queryFn: () => api.listMessages(id, undefined, limit), enabled: Boolean(id), staleTime: 10_000 });
}
export function useCanCreatePublicEvents() {
  return useQuery({ queryKey: dataKeys.canCreatePublic(), queryFn: () => api.canCreatePublicEvents().catch(() => false), staleTime: 60_000 });
}
export function useMutes() {
  return useQuery({ queryKey: dataKeys.mutes(), queryFn: () => api.listMutes(), staleTime: 30_000 });
}
export function useBlocked() {
  return useQuery({ queryKey: dataKeys.blocked(), queryFn: () => api.listBlocked(), staleTime: 30_000 });
}
export function useUserProfile(username: string) {
  return useQuery({ queryKey: dataKeys.userProfile(username), queryFn: () => api.getUserProfile(username), enabled: Boolean(username) });
}
export function useFriendCity(userId: string) {
  return useQuery({
    queryKey: dataKeys.friendCity(userId),
    enabled: Boolean(userId),
    queryFn: async () => {
      const friends = await api.listFriends();
      const username = friends.find((friend) => friend.accepted && friend.userId === userId)?.username;
      if (!username) return null;
      return (await api.getUserProfile(username))?.city ?? null;
    },
  });
}
export function usePeopleNear(lat: number, lng: number, eventId?: string) {
  return useQuery({ queryKey: dataKeys.peopleNear(lat, lng, eventId), queryFn: () => api.peopleNear(lat, lng, eventId), enabled: Number.isFinite(lat) && Number.isFinite(lng) });
}
export function useSignedUrl(path: string | null) {
  return useQuery({
    queryKey: dataKeys.signedUrl(path ?? ""),
    queryFn: () => getSignedUrl(path),
    enabled: Boolean(path),
    staleTime: 50 * 60 * 1000,
  });
}

export function useInvalidateData() {
  const queryClient = useQueryClient();
  return () => refreshData(queryClient);
}

const avatarWaiters = new Map<string, { resolve: (url: string | null) => void }>();
let avatarTimer: ReturnType<typeof setTimeout> | null = null;

export function useAvatarUrl(userId: string) {
  return useQuery({
    queryKey: dataKeys.avatar(userId),
    enabled: Boolean(userId),
    queryFn: () => new Promise<string | null>((resolve) => {
      avatarWaiters.set(userId, { resolve });
      if (!avatarTimer) {
        avatarTimer = setTimeout(async () => {
          avatarTimer = null;
          const batch = new Map(avatarWaiters);
          avatarWaiters.clear();
          try {
            const urls = await api.profileAvatars([...batch.keys()]);
            for (const [id, waiter] of batch) waiter.resolve(urls[id] ?? null);
          } catch {
            for (const waiter of batch.values()) waiter.resolve(null);
          }
        }, 30);
      }
    }),
    staleTime: 30 * 60 * 1000,
  });
}

export function usePublicProfile(username: string) {
  return useQuery({
    queryKey: dataKeys.publicProfile(username),
    queryFn: () => api.getPublicProfile(username),
    enabled: Boolean(username),
  });
}

export function useAdSettings() {
  return useQuery({
    queryKey: dataKeys.adSettings(),
    queryFn: () => api.adSettings(),
    staleTime: 5 * 60 * 1000,
  });
}

export function usePartnerAdsNear(lat: number | null, lng: number | null, placement: string, limit = 10) {
  return useQuery({
    queryKey: dataKeys.partnerAdsNear(lat, lng, placement, limit),
    queryFn: () => api.partnerAdsNear(lat ?? undefined, lng ?? undefined, placement, limit),
  });
}

export function usePartnerAdsSearch(
  lat: number | null,
  lng: number | null,
  query: string | null,
  category: string | null,
  limit = 30,
  offset = 0,
) {
  return useQuery({
    queryKey: dataKeys.partnerAdsSearch(lat, lng, query, category, limit, offset),
    queryFn: () => api.partnerAdsSearch({ lat: lat ?? undefined, lng: lng ?? undefined, query: query ?? undefined, category: category ?? undefined, limit, offset }),
  });
}

export function usePartnerAd(id: string, lat?: number, lng?: number) {
  return useQuery({
    queryKey: dataKeys.partnerAd(id),
    queryFn: () => api.getPartnerAd(id, lat, lng),
    enabled: Boolean(id),
  });
}

export function useChatRealtime(eventId: string) {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!eventId) return;
    return api.watchMessages(
      eventId,
      (row) => {
        const message = parseChatMessage(row as Row);
        queryClient.setQueryData(dataKeys.messages(eventId), (old: unknown) => {
          const messages = Array.isArray(old) ? old as ReturnType<typeof parseChatMessage>[] : [];
          if (messages.some((item) => item.id === message.id)) return messages;
          return [message, ...messages].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        });
      },
      (id) => {
        queryClient.setQueryData(dataKeys.messages(eventId), (old: unknown) =>
          Array.isArray(old) ? (old as ReturnType<typeof parseChatMessage>[]).filter((message) => message.id !== id) : old,
        );
      },
    );
  }, [eventId, queryClient]);
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patch: Record<string, unknown>) => api.updateProfile(patch),
    onSuccess: () => refreshProfileData(queryClient),
  });
}

export function useSetMyAvatar() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ bytes, oldPath }: { bytes: Blob | null; oldPath?: string | null }) => api.setMyAvatar(bytes, oldPath),
    onSuccess: () => refreshProfileData(queryClient),
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof api.createContact>[0]) => api.createContact(input),
    onSuccess: () => refreshContactData(queryClient),
  });
}

export function useUpdateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Record<string, unknown> }) => api.updateContact(id, patch),
    onSuccess: () => refreshContactData(queryClient),
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contact: Parameters<typeof api.deleteContact>[0]) => api.deleteContact(contact),
    onSuccess: () => refreshContactData(queryClient),
  });
}

export function useCreateRdv() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ input, contactIds }: { input: Parameters<typeof api.createRdv>[0]; contactIds: string[] }) => api.createRdv(input, contactIds),
    onSuccess: () => refreshRdvData(queryClient),
  });
}

export function useUpdateRdv() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, patch, contactIds }: { id: string; patch: Record<string, unknown>; contactIds?: string[] }) => api.updateRdv(id, patch, contactIds),
    onSuccess: (_, variables) => refreshRdvData(queryClient).then(() => queryClient.invalidateQueries({ queryKey: dataKeys.rdv(variables.id) })),
  });
}

export function useSetRdvStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: "planifie" | "valide" | "annule" }) => api.setRdvStatus(id, status),
    onSuccess: (_, variables) => refreshRdvData(queryClient).then(() => queryClient.invalidateQueries({ queryKey: dataKeys.rdv(variables.id) })),
  });
}

export function useDeleteRdv() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rdv: Parameters<typeof api.deleteRdv>[0]) => api.deleteRdv(rdv),
    onSuccess: () => refreshRdvData(queryClient),
  });
}

export function useSaveEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof api.saveEvent>[0]) => api.saveEvent(input),
    onSuccess: () => refreshEventData(queryClient),
  });
}

export function useJoinEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, answer }: { eventId: string; answer: "pending" | "accepted" | "declined" }) => api.joinEvent(eventId, answer),
    onSuccess: (_, variables) => refreshEventData(queryClient),
  });
}

export function useSendMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, body }: { eventId: string; body: string }) => api.sendMessage(eventId, body),
    onSuccess: (_, variables) => refreshChatData(queryClient, variables.eventId),
  });
}

export function useDeleteMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, eventId }: { id: string; eventId: string }) => api.deleteMessage(id).then(() => eventId),
    onSuccess: (eventId) => refreshChatData(queryClient, eventId),
  });
}

export function useMarkChatRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ rdvId, eventId }: { rdvId: string; eventId?: string }) => api.markChatRead(rdvId).then(() => ({ rdvId, eventId })),
    onSuccess: ({ rdvId, eventId }) => refreshChatData(queryClient, eventId ?? "", rdvId),
  });
}

export function useRespondFriendRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ friendshipId, accept }: { friendshipId: string; accept: boolean }) => api.respondFriendRequest(friendshipId, accept),
    onSuccess: () => refreshFriendData(queryClient),
  });
}

export function useRemoveFriend() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (friendshipId: string) => api.removeFriend(friendshipId),
    onSuccess: () => refreshFriendData(queryClient),
  });
}

export function useSendFriendRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ username, contactId }: { username: string; contactId?: string }) => api.sendFriendRequest(username, contactId),
    onSuccess: () => refreshFriendData(queryClient),
  });
}

export function useLinkFriendToContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ friendUserId, contactId }: { friendUserId: string; contactId: string }) => api.linkFriendToContact(friendUserId, contactId),
    onSuccess: () => refreshFriendData(queryClient),
  });
}

export function useUnlinkFriend() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (friendUserId: string) => api.unlinkFriend(friendUserId),
    onSuccess: () => refreshFriendData(queryClient),
  });
}

export function useSendRdvInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ rdvId, friendUserId }: { rdvId: string; friendUserId: string }) => api.sendRdvInvite(rdvId, friendUserId),
    onSuccess: (_, variables) => queryClient.invalidateQueries({ queryKey: dataKeys.rdvInvites(variables.rdvId) }),
  });
}

export function useRespondRdvInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ inviteId, answer }: { inviteId: string; answer: "pending" | "accepted" | "declined" }) => api.respondRdvInvite(inviteId, answer),
    onSuccess: () => refreshRdvData(queryClient).then(() => queryClient.invalidateQueries({ queryKey: dataKeys.incomingInvites() })),
  });
}

export function useCancelRdvInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (inviteId: string) => api.cancelRdvInvite(inviteId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: dataKeys.all }),
  });
}

export function useAddPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ raw, contactId, rdvId }: { raw: Blob; contactId?: string | null; rdvId?: string | null }) => api.addPhoto(raw, contactId, rdvId),
    onSuccess: (_, variables) => Promise.all([
      variables.contactId ? queryClient.invalidateQueries({ queryKey: dataKeys.contactPhotos(variables.contactId) }) : Promise.resolve(),
      variables.rdvId ? queryClient.invalidateQueries({ queryKey: dataKeys.sharedRdvPhotos(variables.rdvId) }) : Promise.resolve(),
    ]).then(() => refreshRdvData(queryClient)),
  });
}

export function useDeletePhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (photo: Parameters<typeof api.deletePhoto>[0]) => api.deletePhoto(photo),
    onSuccess: () => refreshData(queryClient),
  });
}

export function useMuteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => api.muteUser(userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: dataKeys.mutes() }),
  });
}

export function useUnmuteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => api.unmuteUser(userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: dataKeys.mutes() }),
  });
}

export function useMuteEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (eventId: string) => api.muteEvent(eventId),
    onSuccess: (_, eventId) => Promise.all([
      queryClient.invalidateQueries({ queryKey: dataKeys.mutes() }),
      queryClient.invalidateQueries({ queryKey: dataKeys.event(eventId) }),
      queryClient.invalidateQueries({ queryKey: dataKeys.feed("contacts") }),
      queryClient.invalidateQueries({ queryKey: dataKeys.feed("public") }),
    ]).then(() => undefined),
  });
}

export function useBlockUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => api.blockUser(userId),
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: dataKeys.blocked() }),
      queryClient.invalidateQueries({ queryKey: dataKeys.friends() }),
      queryClient.invalidateQueries({ queryKey: dataKeys.feed("contacts") }),
      queryClient.invalidateQueries({ queryKey: dataKeys.feed("public") }),
    ]).then(() => undefined),
  });
}

