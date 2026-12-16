import type { FrequencyUnit } from "@/lib/domain/common";

export interface ContactPrefill {
  name?: string;
  email?: string;
  linkedUserId?: string;
  linkedUsername?: string;
  frequencyValue?: number;
  frequencyUnit?: FrequencyUnit;
  categories?: string[];
  birthday?: string;
  city?: string;
  country?: string;
}

const storageKey = "seeu:contact-prefill";

export function storeContactPrefill(value: ContactPrefill): void {
  window.sessionStorage.setItem(storageKey, JSON.stringify(value));
}

export function takeContactPrefill(): ContactPrefill | null {
  const raw = window.sessionStorage.getItem(storageKey);
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null || Array.isArray(value)) return null;
    const record = value as Record<string, unknown>;
    const frequencyUnit = record.frequencyUnit;
    return {
      ...(typeof record.name === "string" ? { name: record.name } : {}),
      ...(typeof record.email === "string" ? { email: record.email } : {}),
      ...(typeof record.linkedUserId === "string" ? { linkedUserId: record.linkedUserId } : {}),
      ...(typeof record.linkedUsername === "string" ? { linkedUsername: record.linkedUsername } : {}),
      ...(typeof record.frequencyValue === "number" && Number.isFinite(record.frequencyValue) ? { frequencyValue: record.frequencyValue } : {}),
      ...(frequencyUnit === "days" || frequencyUnit === "weeks" || frequencyUnit === "months" || frequencyUnit === "years" || frequencyUnit === "never" ? { frequencyUnit } : {}),
      ...(Array.isArray(record.categories) ? { categories: record.categories.filter((item): item is string => typeof item === "string") } : {}),
      ...(typeof record.birthday === "string" ? { birthday: record.birthday } : {}),
      ...(typeof record.city === "string" ? { city: record.city } : {}),
      ...(typeof record.country === "string" ? { country: record.country } : {}),
    };
  } catch {
    return null;
  }
}

export function clearContactPrefill(): void {
  window.sessionStorage.removeItem(storageKey);
}
