import { normalizeLink } from "@/lib/domain/text";

export interface RdvPrefill {
  location?: string;
  lat?: number | null;
  lng?: number | null;
  link?: string | null;
  partnerAdId?: string | null;
}

export interface RdvFormDraft {
  selected: string[];
  mode: "one" | "slots";
  date: string;
  time: string;
  title: string;
  location: string;
  lat: number | null;
  lng: number | null;
  description: string;
  link: string;
  notes: string;
  eventVisibility: "private" | "contacts" | "public";
  status: "planifie" | "valide" | "annule";
  guestsCanInvite: boolean;
  shareInvites: boolean;
  proposedSlots: string[];
  partnerAdId?: string | null;
}

const prefillKey = "seeu.rdv-prefill";
const draftKey = "seeu.rdv-draft";
const pickedPartnerKey = "seeu.pickedPartner";
let currentDraft: RdvFormDraft | null = null;

function readObject(key: string): Record<string, unknown> | null {
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    return typeof value === "object" && value !== null && !Array.isArray(value)
      ? value as Record<string, unknown>
      : null;
  } catch {
    return null;
  }
}

function parsePrefill(value: Record<string, unknown> | null): RdvPrefill | null {
  if (!value) return null;
  const link = typeof value.link === "string" ? normalizeLink(value.link) : null;
  return {
    ...(typeof value.location === "string" ? { location: value.location } : {}),
    ...(typeof value.lat === "number" || value.lat === null ? { lat: value.lat } : {}),
    ...(typeof value.lng === "number" || value.lng === null ? { lng: value.lng } : {}),
    ...(link ? { link } : {}),
    ...(typeof value.partnerAdId === "string" ? { partnerAdId: value.partnerAdId } : {}),
  };
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

export function saveRdvPrefill(value: RdvPrefill): void {
  try {
    sessionStorage.setItem(prefillKey, JSON.stringify(value));
  } catch {
    // The form remains usable when session storage is disabled.
  }
}

export function takeRdvPrefill(): RdvPrefill | null {
  try {
    const explicit = readObject(prefillKey);
    const picked = readObject(pickedPartnerKey);
    sessionStorage.removeItem(prefillKey);
    sessionStorage.removeItem(pickedPartnerKey);
    return parsePrefill({ ...explicit, ...picked });
  } catch {
    return null;
  }
}

export function readRdvDraft(): RdvFormDraft | null {
  const value = readObject(draftKey);
  if (!value || !isStringArray(value.selected) || !isStringArray(value.proposedSlots)) return null;
  if (value.mode !== "one" && value.mode !== "slots") return null;
  if (value.eventVisibility !== "private" && value.eventVisibility !== "contacts" && value.eventVisibility !== "public") return null;
  if (value.status !== "planifie" && value.status !== "valide" && value.status !== "annule") return null;
  if (typeof value.date !== "string" || typeof value.time !== "string" || typeof value.title !== "string" || typeof value.location !== "string" || typeof value.description !== "string" || typeof value.link !== "string" || typeof value.notes !== "string") return null;
  if (!(typeof value.lat === "number" || value.lat === null) || !(typeof value.lng === "number" || value.lng === null)) return null;
  if (!value.selected.every((item) => typeof item === "string") || !value.proposedSlots.every((item) => typeof item === "string")) return null;
  if (typeof value.guestsCanInvite !== "boolean" || typeof value.shareInvites !== "boolean") return null;
  if (value.partnerAdId !== undefined && value.partnerAdId !== null && typeof value.partnerAdId !== "string") return null;
  currentDraft = {
    selected: value.selected,
    mode: value.mode,
    date: value.date,
    time: value.time,
    title: value.title,
    location: value.location,
    lat: value.lat,
    lng: value.lng,
    description: value.description,
    link: value.link,
    notes: value.notes,
    eventVisibility: value.eventVisibility,
    status: value.status,
    guestsCanInvite: value.guestsCanInvite,
    shareInvites: value.shareInvites,
    proposedSlots: value.proposedSlots,
    partnerAdId: value.partnerAdId,
  };
  return currentDraft;
}

export function saveRdvDraft(value: RdvFormDraft): void {
  currentDraft = value;
  try {
    sessionStorage.setItem(draftKey, JSON.stringify(value));
  } catch {
    // The form remains usable when session storage is disabled.
  }
}

export function clearRdvDraft(): void {
  currentDraft = null;
  try {
    sessionStorage.removeItem(draftKey);
  } catch {
    // The form remains usable when session storage is disabled.
  }
}

export function openPartnerPicker(
  router: { push(path: string): void },
  startId?: string,
  lat?: number | null,
  lng?: number | null,
): void {
  if (currentDraft) saveRdvDraft(currentDraft);
  const query = new URLSearchParams({ pick: "1" });
  if (startId) query.set("start", startId);
  if (lat !== null && lat !== undefined) query.set("lat", String(lat));
  if (lng !== null && lng !== undefined) query.set("lng", String(lng));
  try {
    sessionStorage.setItem("seeu.partnerReturn", window.location.pathname + window.location.search);
  } catch {
    // The form remains usable when session storage is disabled.
  }
  router.push(`/partners?${query.toString()}`);
}
