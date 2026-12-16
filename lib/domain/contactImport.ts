import { normalizeText } from "./text";
import type { Contact } from "./people";

export interface ImportedContact {
  key: string;
  name: string;
  phone: string | null;
  email: string | null;
  birthday: string | null;
  notes: string | null;
}

let sequence = 0;

export function nextImportKey(): string {
  return `imp-${++sequence}`;
}

export function cleanPhone(raw: string | null | undefined): string | null {
  if (raw === null || raw === undefined) return null;
  let value = raw.trim().replace(/^tel:/i, "");
  value = value.split(";")[0].replace(/\s+/g, " ").trim();
  if (!/\d/.test(value)) return null;
  return value.slice(0, 40);
}

export function cleanEmail(raw: string | null | undefined): string | null {
  if (raw === null || raw === undefined) return null;
  const value = raw.trim().replace(/^mailto:/i, "").toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(value)) return null;
  return value.slice(0, 120);
}

export function phoneKey(phone: string | null | undefined): string | null {
  if (phone === null || phone === undefined) return null;
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length < 6) return null;
  return digits.length > 9 ? digits.slice(-9) : digits;
}

export function nameKey(name: string): string {
  return normalizeText(name).replace(/\s+/g, " ");
}

export function emailKey(email: string | null | undefined): string | null {
  const value = email?.trim().toLowerCase();
  return value || null;
}

export interface DedupeResult {
  fresh: ImportedContact[];
  alreadyThere: number;
  duplicates: number;
}

export function dedupeImported(
  list: ImportedContact[],
  existing: Pick<Contact, "name" | "phone" | "email">[],
): DedupeResult {
  const appNames = new Set(existing.map((contact) => nameKey(contact.name)));
  const appPhones = new Set(existing.map((contact) => phoneKey(contact.phone)).filter((value): value is string => value !== null));
  const appEmails = new Set(existing.map((contact) => emailKey(contact.email)).filter((value): value is string => value !== null));
  const seenNames = new Set<string>();
  const seenPhones = new Set<string>();
  const seenEmails = new Set<string>();
  const fresh: ImportedContact[] = [];
  let alreadyThere = 0;
  let duplicates = 0;

  for (const contact of list) {
    const name = nameKey(contact.name);
    const phone = phoneKey(contact.phone);
    const email = emailKey(contact.email);
    if (appNames.has(name) || (phone !== null && appPhones.has(phone)) || (email !== null && appEmails.has(email))) {
      alreadyThere++;
      continue;
    }
    if (seenNames.has(name) || (phone !== null && seenPhones.has(phone)) || (email !== null && seenEmails.has(email))) {
      duplicates++;
      continue;
    }
    seenNames.add(name);
    if (phone !== null) seenPhones.add(phone);
    if (email !== null) seenEmails.add(email);
    fresh.push(contact);
  }
  return { fresh, alreadyThere, duplicates };
}
