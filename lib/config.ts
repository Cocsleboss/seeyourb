export const config = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  websiteUrl: (process.env.NEXT_PUBLIC_WEBSITE_URL ?? "https://see-u-web-site.vercel.app").replace(/\/+$/, ""),
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "",
} as const;

export const isConfigured = (): boolean => Boolean(config.supabaseUrl && config.supabaseAnonKey);
export const appDownloadUrl = config.websiteUrl;

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
} as const;
export const firebaseVapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY ?? "";
export const pushConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.messagingSenderId && firebaseConfig.appId && firebaseVapidKey,
);

export const features = {
  publicEvents: false,
} as const;

export type LegalPage = "privacy" | "terms" | "notice";

const legalPaths: Record<LegalPage, string> = {
  privacy: "/confidentialite",
  terms: "/conditions",
  notice: "/mentions-legales",
};

export function legalPageUrl(page: LegalPage): string {
  return `${config.websiteUrl}${legalPaths[page]}`;
}

export function openLegalPage(page: LegalPage): void {
  window.open(legalPageUrl(page), "_blank", "noopener,noreferrer");
}

/** Set from package.json in next.config.ts. */
export const appVersion = process.env.NEXT_PUBLIC_APP_VERSION ?? "";
