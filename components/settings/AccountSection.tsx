"use client";

import { LogOut, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/Card";
import { t } from "@/lib/i18n";

export function AccountSection({
  onChangePassword,
  onSignOut,
  onDelete,
}: {
  onChangePassword(): void;
  onSignOut(): void;
  onDelete(): void;
}) {
  return (
    <section>
      <SectionTitle>{t("account")}</SectionTitle>
      <div className="space-y-2">
        <Button full variant="secondary" onClick={onChangePassword}>{t("changePassword")}</Button>
        <Button full variant="outline" onClick={onSignOut}><LogOut className="h-4 w-4" />{t("signOut")}</Button>
        <Button full variant="danger" onClick={onDelete}><Trash2 className="h-4 w-4" />{t("deleteMyAccount")}</Button>
      </div>
    </section>
  );
}
