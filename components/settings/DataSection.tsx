"use client";

import Link from "next/link";
import { BookUser, Download, ShieldOff } from "lucide-react";
import { Card, RowList, SectionTitle } from "@/components/ui/Card";
import { t } from "@/lib/i18n";

export function DataSection({ onExport }: { onExport(): void }) {
  return (
    <section>
      <SectionTitle>{t("data")}</SectionTitle>
      <Card className="p-0">
        <RowList>
          <SettingsLink icon={<BookUser className="h-5 w-5" />} title={t("importFromPhoneLong")} subtitle={t("importFromPhoneSub")} href="/contacts/import" />
          <button type="button" onClick={onExport} className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left">
            <Download className="h-5 w-5 text-brand-600" />
            <span>
              <strong className="block text-sm">{t("exportData")}</strong>
              <span className="text-xs text-gray-500">{t("exportDataSub")}</span>
            </span>
          </button>
          <SettingsLink icon={<ShieldOff className="h-5 w-5" />} title={t("mutedAndBlocked")} subtitle={t("mutedAndBlockedSub")} href="/settings/moderation" />
        </RowList>
      </Card>
    </section>
  );
}

function SettingsLink({ icon, title, subtitle, href }: { icon: React.ReactNode; title: string; subtitle?: string; href: string }) {
  return (
    <Link href={href} className="flex min-h-14 items-center gap-3 px-4 py-3">
      <span className="text-brand-600">{icon}</span>
      <span>
        <strong className="block text-sm">{title}</strong>
        {subtitle && <span className="text-xs text-gray-500">{subtitle}</span>}
      </span>
    </Link>
  );
}
