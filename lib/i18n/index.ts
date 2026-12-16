// Languages: follows the browser unless the user picked one. `t()` works anywhere
// (components, toasts, helpers): the whole app renders in the browser, after the
// messages are loaded (see I18nProvider), and is remounted when the language changes.
import { formatMessage } from "./format";
import type { MessageParams } from "./keys";

export type MessageKey = keyof MessageParams;
export type Language = "fr" | "en" | "nl" | "bg";

export const LANGUAGES: Record<Language, string> = { fr: "Français", en: "English", nl: "Nederlands", bg: "Български" };
export const FALLBACK_LANGUAGE: Language = "fr";
const STORAGE_KEY = "seeu.language";

let messages: Partial<Record<MessageKey, string>> = {};
let current: Language = FALLBACK_LANGUAGE;

/** Active language code. */
export const currentLanguage = (): Language => current;

/** BCP 47 tag for Intl / date formats. */
export const currentLocale = (): string => ({ fr: "fr-FR", en: "en-GB", nl: "nl-BE", bg: "bg-BG" })[current];

type Args<K extends MessageKey> = MessageParams[K] extends undefined ? [] : [params: MessageParams[K]];

/** Translated text: t("today"), t("nDays", { n: 3 }). */
export function t<K extends MessageKey>(key: K, ...args: Args<K>): string {
  return formatMessage(messages[key] ?? key, args[0] as Record<string, string | number> | undefined, current);
}

const isLanguage = (v: unknown): v is Language => typeof v === "string" && Object.hasOwn(LANGUAGES, v);

/** The user's choice; null = follow the browser. */
export function languageChoice(): Language | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return isLanguage(v) ? v : null;
  } catch {
    return null;
  }
}

export function systemLanguage(): Language {
  return navigator.languages.map((l) => l.slice(0, 2).toLowerCase()).find(isLanguage) ?? FALLBACK_LANGUAGE;
}

const loaders: Record<Language, () => Promise<{ default: Partial<Record<MessageKey, string>> }>> = {
  fr: () => import("./messages/fr.json"),
  en: () => import("./messages/en.json"),
  nl: () => import("./messages/nl.json"),
  bg: () => import("./messages/bg.json"),
};

export async function loadLanguage(lang: Language): Promise<void> {
  messages = (await loaders[lang]()).default;
  current = lang;
}

export function saveLanguageChoice(lang: Language | null): void {
  try {
    if (lang) localStorage.setItem(STORAGE_KEY, lang);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* private mode: this visit only */
  }
}
