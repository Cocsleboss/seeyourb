"use client";

import { Eye, EyeOff, MailCheck } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { CaptchaSheet } from "@/components/auth/CaptchaSheet";
import { UsernameInput, usernameOk, type UsernameState } from "@/components/UsernameInput";
import { Button, Card, Field, InfoBox, Input, LanguagePicker, PageLoader, SegmentedControl } from "@/components/ui";
import { config, isConfigured, legalPageUrl } from "@/lib/config";
import { errorMessage } from "@/lib/errors";
import { currentLanguage, t } from "@/lib/i18n";
import { PendingLink, parseLinkTarget, type LinkTarget } from "@/lib/links";
import { minPasswordLength, isValidEmail } from "@/lib/domain/text";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup" | "magic" | "forgot";

function safeNext(raw: string | null): string | null {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : null;
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const rawNext = safeNext(params.get("next"));
  const [pending, setPending] = useState<LinkTarget | null>(null);
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [usernameState, setUsernameState] = useState<UsernameState>("empty");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<{ title: string; text: string } | null>(null);
  const [captchaOpen, setCaptchaOpen] = useState(false);

  useEffect(() => {
    let active = true;
    void PendingLink.load().then(() => {
      if (!active) return;
      if (rawNext) {
        const target = parseLinkTarget(new URL(rawNext, window.location.origin));
        if (target) {
          PendingLink.save(target);
          setMode("signup");
        }
      }
      setPending(PendingLink.current);
    });
    return () => {
      active = false;
    };
  }, [rawNext]);

  const finishSignIn = useCallback(() => {
    router.replace("/");
    router.refresh();
  }, [router]);

  const runAuth = useCallback(async (captchaToken: string | null) => {
    setError(null);
    const cleanEmail = email.trim().toLowerCase();
    const auth = createClient().auth;
    try {
      if (mode === "login") {
        const { error: authError } = await auth.signInWithPassword({ email: cleanEmail, password, options: { captchaToken: captchaToken ?? undefined } });
        if (authError) throw authError;
        finishSignIn();
      } else if (mode === "signup") {
        const { data, error: authError } = await auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            captchaToken: captchaToken ?? undefined,
            data: { username, locale: currentLanguage(), ...(name.trim() ? { display_name: name.trim() } : {}) },
          },
        });
        if (authError) throw authError;
        if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          setError(t("errAccountExists"));
        } else if (data.session) {
          finishSignIn();
        } else {
          setSent({ title: t("checkMailboxTitle"), text: t("checkMailboxText", { email: cleanEmail }) });
        }
      } else if (mode === "magic") {
        const { error: authError } = await auth.signInWithOtp({
          email: cleanEmail,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
            shouldCreateUser: true,
            captchaToken: captchaToken ?? undefined,
          },
        });
        if (authError) throw authError;
        setSent({ title: t("magicSentTitle"), text: t("magicSentText", { email: cleanEmail }) });
      } else {
        const { error: authError } = await auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
          captchaToken: captchaToken ?? undefined,
        });
        if (authError) throw authError;
        setSent({ title: t("resetSentTitle"), text: t("resetSentText", { email: cleanEmail }) });
      }
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  }, [email, finishSignIn, mode, name, password, username]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (busy || !valid) return;
    setBusy(true);
    if (config.turnstileSiteKey) {
      setCaptchaOpen(true);
    } else {
      void runAuth(null);
    }
  };

  const receiveCaptcha = useCallback((token: string) => {
    setCaptchaOpen(false);
    void runAuth(token);
  }, [runAuth]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError(null);
    setSent(null);
  };

  if (!isConfigured()) {
    return (
      <AuthShell>
        <Card><p role="alert" className="text-sm text-red-600">{t("configMissing")}</p></Card>
      </AuthShell>
    );
  }
  if (sent) {
    return (
      <AuthShell>
        <div className="mb-3 flex justify-end"><LanguagePicker /></div>
        <Card className="flex flex-col items-center text-center">
          <MailCheck className="mb-3 h-10 w-10 text-brand-600 dark:text-brand-300" />
          <h2 className="text-lg font-semibold">{sent.title}</h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{sent.text}</p>
          <Button variant="secondary" full className="mt-5" onClick={() => switchMode("login")}>{t("backToLogin")}</Button>
        </Card>
      </AuthShell>
    );
  }

  const passwordMode = mode === "login" || mode === "signup";
  const cleanEmail = email.trim();
  const valid = isValidEmail(cleanEmail) && (
    mode === "login" ? password.length > 0 :
    mode === "signup" ? password.length >= minPasswordLength && usernameOk(usernameState) :
    true
  );

  return (
    <AuthShell>
      <div className="mb-3 flex justify-end"><LanguagePicker /></div>
      {pending && (
        <InfoBox>
          {pending.kind === "profile" || pending.kind === "friendSearch"
            ? t("pendingProfileBanner", { username: pending.value })
            : t("pendingEventBanner")}
        </InfoBox>
      )}
      <Card className="mt-3 space-y-4">
        {passwordMode ? (
          <SegmentedControl<Mode>
            options={[{ value: "login", label: t("loginTab") }, { value: "signup", label: t("signupTab") }]}
            value={mode}
            onChange={switchMode}
          />
        ) : (
          <div>
            <h2 className="text-lg font-semibold">{t(mode === "magic" ? "magicLink" : "forgotPassword")}</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{t(mode === "magic" ? "magicLinkHelp" : "forgotHelp")}</p>
          </div>
        )}

        <form onSubmit={submit} className="space-y-4" noValidate>
          {mode === "signup" && (
            <>
              <Field label={t("firstNameLabel")} htmlFor="signup-name">
                <Input id="signup-name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} placeholder={t("nameExample")} maxLength={60} />
              </Field>
              <UsernameInput value={username} onChange={setUsername} onState={setUsernameState} required />
            </>
          )}
          <Field label={t("emailLabel")} htmlFor="auth-email" required>
            <Input id="auth-email" type="email" inputMode="email" autoCapitalize="none" autoCorrect="off" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder={t("emailHint")} />
          </Field>
          {passwordMode && (
            <Field label={t("passwordLabel")} htmlFor="auth-password" required hint={mode === "signup" ? t("passwordMin") : undefined}>
              <div className="relative">
                <Input id="auth-password" type={showPassword ? "text" : "password"} minLength={minPasswordLength} required autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} className="pr-12" />
                <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={t(showPassword ? "hidePassword" : "showPassword")} className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800">
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </Field>
          )}
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-200">{error}</p>}
          <Button type="submit" full size="lg" loading={busy} disabled={!valid}>
            {t(mode === "login" ? "signIn" : mode === "signup" ? "createAccount" : mode === "magic" ? "getLink" : "sendLink")}
          </Button>
        </form>

        {mode === "signup" && (
          <div className="text-center text-xs text-gray-500 dark:text-gray-400">
            <p>{t("signupLegal")}</p>
            <div className="mt-2 flex justify-center gap-4">
              <a href={legalPageUrl("terms")} target="_blank" rel="noopener noreferrer" className="text-brand-600 dark:text-brand-300">{t("termsOfUse")}</a>
              <a href={legalPageUrl("privacy")} target="_blank" rel="noopener noreferrer" className="text-brand-600 dark:text-brand-300">{t("privacyPolicy")}</a>
            </div>
          </div>
        )}
        {mode === "login" && (
          <div className="flex flex-col items-center gap-1 text-sm text-brand-600 dark:text-brand-300">
            <button type="button" className="hover:underline" onClick={() => switchMode("forgot")}>{t("forgotPasswordQ")}</button>
            <button type="button" className="hover:underline" onClick={() => switchMode("magic")}>{t("getMagicLink")}</button>
          </div>
        )}
        {mode === "signup" && <button type="button" className="w-full text-center text-sm text-brand-600 hover:underline dark:text-brand-300" onClick={() => switchMode("magic")}>{t("getMagicLink")}</button>}
        {(mode === "magic" || mode === "forgot") && <button type="button" className="w-full text-center text-sm text-brand-600 hover:underline dark:text-brand-300" onClick={() => switchMode("login")}>{t("backToLogin")}</button>}
      </Card>
      <CaptchaSheet open={captchaOpen} onClose={() => { setCaptchaOpen(false); setBusy(false); }} onToken={receiveCaptcha} />
    </AuthShell>
  );
}

function LoginContent() {
  const params = useSearchParams();
  const linkError = params.get("error");
  const message = linkError === "expired" ? t("errLinkExpired") : linkError === "device" ? t("errLinkOtherDevice") : null;
  return (
    <>
      {message && <div className="mx-auto mb-4 max-w-sm rounded-xl bg-red-50 px-3 py-2 text-center text-sm text-red-700 dark:bg-red-900/30 dark:text-red-200">{message}</div>}
      <LoginForm />
    </>
  );
}

export default function LoginPage() {
  return <Suspense fallback={<PageLoader />}><LoginContent /></Suspense>;
}
