"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { Button, Card, Field, Input, LanguagePicker, LinkButton, PageLoader, useToast } from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";
import { minPasswordLength } from "@/lib/domain/text";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const toast = useToast();
  const [ready, setReady] = useState<"loading" | "ok" | "none">("loading");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    let active = true;
    void supabase.auth.getSession().then(({ data, error: authError }) => {
      if (active) setReady(authError ? "none" : data.session ? "ok" : "none");
    }).catch(() => {
      if (active) setReady("none");
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (active && (event === "PASSWORD_RECOVERY" || session)) setReady("ok");
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (password.length < minPasswordLength) return setError(t("passwordMin"));
    if (password !== confirmation) return setError(t("passwordsDiffer"));
    setBusy(true);
    try {
      const { error: authError } = await createClient().auth.updateUser({ password });
      if (authError) throw authError;
      toast.success(t("passwordUpdated"));
      router.replace("/");
      router.refresh();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell title={t("newPassword")}>
      <div className="mb-3 flex justify-end"><LanguagePicker /></div>
      <Card>
        {ready === "loading" && <PageLoader />}
        {ready === "none" && (
          <div className="space-y-4 text-center">
            <p className="font-semibold">{t("errLinkExpired")}</p>
            <LinkButton href="/login" full>{t("backToLogin")}</LinkButton>
          </div>
        )}
        {ready === "ok" && (
          <form onSubmit={submit} className="space-y-4" noValidate>
            <Field label={t("newPassword")} htmlFor="password-1" required hint={t("passwordMin")}>
              <Input id="password-1" type="password" autoComplete="new-password" minLength={minPasswordLength} value={password} onChange={(event) => setPassword(event.target.value)} />
            </Field>
            <Field label={t("confirmPassword")} htmlFor="password-2" required error={confirmation && password !== confirmation ? t("passwordsDiffer") : null}>
              <Input id="password-2" type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
            </Field>
            {error && <p role="alert" className="text-sm text-red-600 dark:text-red-300">{error}</p>}
            <Button type="submit" full size="lg" loading={busy} disabled={password.length < minPasswordLength || !confirmation}>{t("save")}</Button>
          </form>
        )}
      </Card>
    </AuthShell>
  );
}
