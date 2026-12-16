import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Only a path of this site ("//x" and "/\\x" are other sites for the URL parser). */
function safePath(next: string | null, base: string): URL {
  const home = new URL("/", base);
  try {
    const url = new URL(next ?? "/", base);
    return url.origin === home.origin ? url : home;
  } catch {
    return home;
  }
}

/**
 * Target of the links sent by Supabase (sign-up confirmation, magic link, password reset):
 * trades the code for a session, then redirects. On failure, /login shows the message of the code.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  // Behind Vercel the public host is in x-forwarded-host.
  const forwardedHost = request.headers.get("x-forwarded-host");
  const base = process.env.NODE_ENV === "development" || !forwardedHost ? url.origin : `https://${forwardedHost}`;
  const fail = (reason: "expired" | "device") => NextResponse.redirect(new URL(`/login?error=${reason}`, base));

  if (url.searchParams.has("error")) return fail("expired");

  const supabase = await createClient();
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(safePath(url.searchParams.get("next"), base));
    // PKCE: the link must be opened in the browser that asked for it.
    if (error.message.toLowerCase().includes("code verifier")) return fail("device");
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (!error) return NextResponse.redirect(safePath(url.searchParams.get("next"), base));
  }
  return fail("expired");
}
