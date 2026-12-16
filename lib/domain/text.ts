import { t } from "@/lib/i18n";

const accents: Record<string, string> = {
  à: "a", á: "a", â: "a", ã: "a", ä: "a", å: "a", ā: "a", ă: "a", ą: "a",
  ç: "c", ć: "c", č: "c", ď: "d", đ: "d",
  è: "e", é: "e", ê: "e", ë: "e", ē: "e", ė: "e", ę: "e", ě: "e",
  ì: "i", í: "i", î: "i", ï: "i", ī: "i", į: "i", ı: "i",
  ľ: "l", ł: "l", ñ: "n", ń: "n", ň: "n",
  ò: "o", ó: "o", ô: "o", õ: "o", ö: "o", ø: "o", ō: "o", ő: "o",
  œ: "oe", æ: "ae", ß: "ss",
  ř: "r", ś: "s", š: "s", ş: "s", ș: "s", ť: "t", ț: "t",
  ù: "u", ú: "u", û: "u", ü: "u", ū: "u", ů: "u", ű: "u", ų: "u",
  ý: "y", ÿ: "y", ź: "z", ż: "z", ž: "z",
};

export function normalizeText(value: string): string {
  let normalized = "";
  for (const char of value.toLowerCase().trim()) {
    if (/[\u0300-\u036f]/u.test(char)) continue;
    normalized += accents[char] ?? char;
  }
  return normalized;
}

export function matchesQuery(haystack: string | null | undefined, query: string): boolean {
  if (!query.trim()) return true;
  return haystack !== null && haystack !== undefined && normalizeText(haystack).includes(normalizeText(query));
}

export function matchesAny(fields: Iterable<string | null | undefined>, query: string): boolean {
  if (!query.trim()) return true;
  for (const field of fields) if (matchesQuery(field, query)) return true;
  return false;
}

export function compareNames(a: string, b: string): number {
  const left = normalizeText(a);
  const right = normalizeText(b);
  return left < right ? -1 : left > right ? 1 : a < b ? -1 : a > b ? 1 : 0;
}

export function capitalize(value: string): string {
  return value ? value[0].toLocaleUpperCase() + value.slice(1) : value;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toLocaleUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toLocaleUpperCase();
}

export function colorIndexFor(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (Math.imul(hash, 31) + name.charCodeAt(i)) >>> 0;
  return hash % 10;
}

export function joinNames(names: string[], max = 3): string {
  const list = names.filter(Boolean);
  if (!list.length) return "";
  if (list.length === 1) return list[0];
  if (list.length <= max) return `${list.slice(0, -1).join(", ")} ${t("and")} ${list[list.length - 1]}`;
  return `${list.slice(0, max).join(", ")} ${t("andOthers", { n: list.length - max })}`;
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function isValidEmail(value: string): boolean {
  return emailPattern.test(value.trim());
}

export const minPasswordLength = 8;
export const usernameMin = 3;
export const usernameMax = 20;
export const usernameRe = /^[a-z0-9][a-z0-9_.]{2,19}$/;

export function usernameHint(): string {
  return t("usernameHint");
}

export function normalizeUsername(raw: string): string {
  return normalizeText(raw).replace(/[^a-z0-9_.]/g, "").slice(0, usernameMax);
}

export function usernameFormatError(value: string): string | null {
  if (value.length < usernameMin) return t("usernameTooShort", { n: usernameMin });
  if (!/^[a-z0-9]/.test(value)) return t("usernameBadStart");
  if (!usernameRe.test(value)) return usernameHint();
  return null;
}

export function handle(username: string | null | undefined): string {
  return !username ? "" : `@${username}`;
}

export function suggestUsername(source: string | null | undefined): string {
  const base = normalizeUsername((source ?? "").split("@")[0].replace(/\s+/g, "."));
  return base.replace(/^[_.]+/, "");
}

export function normalizeLink(raw: string): string | null {
  let value = raw.trim();
  if (!value) return null;
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;
  try {
    const url = new URL(value);
    if (!url.host || !url.host.includes(".") || /\s/.test(value)) return null;
    return value;
  } catch {
    return null;
  }
}
