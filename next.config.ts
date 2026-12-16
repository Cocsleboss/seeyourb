import type { NextConfig } from "next";
import pkg from "./package.json";

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin : "";
const dev = process.env.NODE_ENV === "development";

const csp = [
  "default-src 'self'",
  // Next.js needs inline scripts; Turnstile is the captcha of the sign-in screens.
  `script-src 'self' 'unsafe-inline' ${dev ? "'unsafe-eval' " : ""}https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data: ${supabase} https://tile.openstreetmap.org`,
  // Photon: place search. googleapis: push registration (Firebase).
  `connect-src 'self' ${supabase} ${supabase.replace(/^http/, "ws")} https://photon.komoot.io https://firebaseinstallations.googleapis.com https://fcmregistrations.googleapis.com`,
  "frame-src https://challenges.cloudflare.com",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  env: { NEXT_PUBLIC_APP_VERSION: pkg.version },
  // Same addresses as the links shared by the app and its notifications.
  async redirects() {
    return [
      { source: "/@:username", destination: "/u/:username", permanent: false },
      { source: "/e/:id", destination: "/event/:id", permanent: false },
      { source: "/rdv/:id/chat", destination: "/rdv/:id#chat", permanent: false },
      { source: "/friends", has: [{ type: "query", key: "q", value: "(?<q>.+)" }], destination: "/contacts?ami=:q", permanent: false },
      { source: "/friends", destination: "/contacts", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;
