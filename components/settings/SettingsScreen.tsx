"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { AccountSection } from "@/components/settings/AccountSection";
import { DataSection } from "@/components/settings/DataSection";
import { InstallSection } from "@/components/settings/InstallSection";
import { LanguageSection } from "@/components/settings/LanguageSection";
import { LegalSection } from "@/components/settings/LegalSection";
import { NotificationsSection } from "@/components/settings/NotificationsSection";
import { ProfileSection, type ProfileFormValues } from "@/components/settings/ProfileSection";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import { ErrorCard } from "@/components/ui/Feedback";
import { Field, Input } from "@/components/ui/Field";
import { Page, TopBar } from "@/components/ui/TopBar";
import { Sheet } from "@/components/ui/Sheet";
import { useUpdateProfile } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { errorMessage } from "@/lib/errors";
import { dayIso } from "@/lib/domain/dates";
import { useSession } from "@/lib/session";
import { useToast } from "@/components/ui/Toast";
import { t } from "@/lib/i18n";

export function SettingsScreen() {
  const { profile, setProfile, signOut, refresh, profileError } = useSession();
  const toast = useToast();
  const update = useUpdateProfile();
  const [busySave, setBusySave] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [passwordAgain, setPasswordAgain] = useState("");

  const saveProfile = async (values: ProfileFormValues, event: FormEvent) => {
    event.preventDefault();
    if (!profile) return;
    setBusySave(true);
    try {
      setProfile(await update.mutateAsync({ ...values }));
      toast.success(t("profileUpdated"));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusySave(false);
    }
  };

  const setPreference = async (field: string, value: boolean | number) => {
    try {
      setProfile(await update.mutateAsync({ [field]: value }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const exportJson = async () => {
    try {
      const data = await api.exportData();
      const file = new File([JSON.stringify(data, null, 2)], `seeu-export-${dayIso(new Date())}.json`, { type: "application/json" });
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: t("exportSubject") });
          return;
        } catch (error) {
          if (error instanceof Error && error.name === "AbortError") return;
          // Sharing refused by the browser (the tap is too old after the download): save the file instead.
        }
      }
      const blob = new Blob([file], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const deleteAccount = async () => {
    try {
      await api.deleteAccount();
      setDeleteOpen(false);
      toast.success(t("accountDeleted"));
    } catch (error) {
      toast.error(errorMessage(error));
      throw error;
    }
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    setPasswordError(null);
    if (password.length < 8) {
      setPasswordError(t("errWeakPassword"));
      return;
    }
    if (password !== passwordAgain) {
      setPasswordError(t("passwordsNoMatch"));
      return;
    }
    setPasswordBusy(true);
    try {
      const { error } = await createClient().auth.updateUser({ password });
      if (error) throw error;
      toast.success(t("passwordUpdated"));
      setPasswordOpen(false);
      setPassword("");
      setPasswordAgain("");
    } catch (error) {
      setPasswordError(errorMessage(error));
    } finally {
      setPasswordBusy(false);
    }
  };

  if (!profile) {
    return (
      <>
        <TopBar title={t("settings")} />
        <Page>
          {profileError ? <ErrorCard error={profileError} onRetry={() => void refresh()} /> : <Card className="h-52 animate-pulse" />}
        </Page>
      </>
    );
  }

  return (
    <>
      <TopBar title={t("settings")} helpTips={["settingsShare", "settingsPublic", "settingsNotifications", "settingsReplay"]} />
      <Page className="space-y-6">
        <ProfileSection key={profile.id} profile={profile} busy={busySave} onSave={saveProfile} />
        <NotificationsSection profile={profile} onPreference={(field, value) => void setPreference(field, value)} />
        <LanguageSection />
        <InstallSection />
        <DataSection onExport={() => void exportJson()} />
        <LegalSection />
        <AccountSection
          onChangePassword={() => setPasswordOpen(true)}
          onSignOut={() => void signOut().catch((error: unknown) => toast.error(errorMessage(error)))}
          onDelete={() => setDeleteOpen(true)}
        />
        <p className="text-center text-sm text-gray-500">{t("privacyFooter")}</p>
      </Page>
      <ConfirmSheet
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={t("deleteAccountTitle")}
        message={t("deleteAccountMessage")}
        confirmLabel={t("deleteMyAccount")}
        danger
        onConfirm={deleteAccount}
      />
      <Sheet open={passwordOpen} onClose={() => setPasswordOpen(false)} title={t("changePassword")}>
        <form className="space-y-3" onSubmit={(event) => void changePassword(event)}>
          <Field label={t("newPassword")} hint={t("passwordMin")}>
            <Input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </Field>
          <Field label={t("confirm")} error={passwordError}>
            <Input type="password" autoComplete="new-password" value={passwordAgain} onChange={(event) => setPasswordAgain(event.target.value)} />
          </Field>
          <Button full loading={passwordBusy} type="submit">{t("save")}</Button>
        </form>
      </Sheet>
    </>
  );
}
