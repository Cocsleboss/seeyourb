"use client";

import { LogOut, ShieldAlert } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { UsernameInput, usernameOk, type UsernameState } from "@/components/UsernameInput";
import { Button, Card, Field, Input, Splash, useToast } from "@/components/ui";
import { suggestUsername, usernameFormatError } from "@/lib/domain/text";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";
import { PendingLink } from "@/lib/links";
import { useSession } from "@/lib/session";
import { useUpdateProfile } from "@/lib/data/queries";
import { dayIso, today } from "@/lib/domain/dates";
import { MyAvatarPicker } from "@/components/shared/MyAvatarPicker";

export function ProfileGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const session = useSession();
  const toast = useToast();
  const pathname = usePathname();
  const [linkLoaded, setLinkLoaded] = useState(false);
  /** Page being left for the pending link: kept off screen, or it would start its own navigation. */
  const [leaving, setLeaving] = useState<string | null>(null);

  useEffect(() => {
    void PendingLink.load().finally(() => setLinkLoaded(true));
  }, []);

  useEffect(() => {
    if (!linkLoaded || session.loading || session.profileError || !session.profile || session.needsUsername || session.banned) return;
    const pending = PendingLink.take();
    if (!pending || pending.location.split("?")[0] === pathname) return;
    setLeaving(pathname);
    router.replace(pending.location);
  }, [pathname, linkLoaded, session.loading, session.profileError, session.profile, session.needsUsername, session.banned, router]);

  useEffect(() => setLeaving((from) => (from === pathname ? from : null)), [pathname]);

  useEffect(() => {
    if (!session.loading && !session.user) router.replace("/login");
  }, [session.loading, session.user, router]);

  if (session.loading || !linkLoaded) return <Splash />;
  if (!session.user) return <Splash />;
  if (session.banned) return <SuspendedScreen />;
  if (session.profileError) {
    return (
      <AuthShell title="SeeU">
        <Card className="space-y-4">
          <p role="alert" className="text-sm text-red-600 dark:text-red-300">{session.profileError}</p>
          <Button full onClick={() => void session.refresh()}>{t("retry")}</Button>
          <Button variant="secondary" full onClick={() => void session.signOut().catch((error: unknown) => toast.error(errorMessage(error)))}>{t("signOut")}</Button>
        </Card>
      </AuthShell>
    );
  }
  if (!session.profile) return <Splash />;
  if (session.needsUsername) return <CompleteProfile />;
  if (leaving === pathname) return <Splash />;
  return <>{children}</>;
}

function SuspendedScreen() {
  const session = useSession();
  const toast = useToast();
  return (
    <AuthShell title={t("bannedTitle")}>
      <Card className="space-y-4 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-red-600 dark:text-red-400" />
        <p className="text-[15px] leading-relaxed">{t("bannedMessage")}</p>
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("bannedHelp")}</p>
        <Button variant="outline" full onClick={() => void session.signOut().catch((error: unknown) => toast.error(errorMessage(error)))}>
          <LogOut className="h-4 w-4" />{t("signOut")}
        </Button>
      </Card>
    </AuthShell>
  );
}

function CompleteProfile() {
  const { profile, user, setProfile, signOut } = useSession();
  const router = useRouter();
  const toast = useToast();
  const updateProfile = useUpdateProfile();
  const [username, setUsername] = useState(profile?.username ?? suggestUsername(profile?.displayName || user?.email));
  const [state, setState] = useState<UsernameState>("empty");
  const [displayName, setDisplayName] = useState(profile?.displayName ?? "");
  const [birthday, setBirthday] = useState(profile?.birthday ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const updated = await updateProfile.mutateAsync({
        username,
        display_name: displayName.trim() || username,
        birthday: birthday || null,
      });
      setProfile(updated);
      toast.success(t("profileUpdated"));
      router.refresh();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(false);
    }
  };

  const usernameValid = usernameOk(state) && !usernameFormatError(username);
  return (
    <AuthShell title={t("completeProfileTitle")} subtitle={t("completeProfileSub")}>
      <Card>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <MyAvatarPicker />
          <UsernameInput value={username} onChange={setUsername} onState={setState} required />
          <Field label={t("displayName")} htmlFor="complete-name" hint={t("yourFirstName")}>
            <Input id="complete-name" autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={60} />
          </Field>
          <Field label={t("birthDate")} htmlFor="complete-birthday" hint={t("birthDateHint")}>
            <Input id="complete-birthday" type="date" value={birthday} max={dayIso(today())} onChange={(event) => setBirthday(event.target.value)} />
          </Field>
          {error && <p role="alert" className="text-sm text-red-600 dark:text-red-300">{error}</p>}
          <Button type="submit" full size="lg" loading={busy} disabled={!usernameValid}>
            {t("continueLabel")}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-500 dark:text-gray-400">
          {user?.email} · <button className="text-brand-600 dark:text-brand-300" type="button" onClick={() => void signOut().catch((reason: unknown) => toast.error(errorMessage(reason)))}>{t("signOut")}</button>
        </p>
      </Card>
    </AuthShell>
  );
}
