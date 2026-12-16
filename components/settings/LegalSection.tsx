"use client";

import Link from "next/link";
import { FileText, MapPin, ShieldCheck } from "lucide-react";
import { Card, RowList, SectionTitle } from "@/components/ui/Card";
import { legalPageUrl } from "@/lib/config";
import { t } from "@/lib/i18n";

export function LegalSection() {
  return (
    <section>
      <SectionTitle>{t("legalInfo")}</SectionTitle>
      <Card className="p-0">
        <RowList>
          <LegalLink label={t("privacyPolicy")} href={legalPageUrl("privacy")} icon={<ShieldCheck className="h-5 w-5" />} />
          <LegalLink label={t("termsOfUse")} href={legalPageUrl("terms")} icon={<FileText className="h-5 w-5" />} />
          <LegalLink label={t("legalNotice")} href={legalPageUrl("notice")} icon={<MapPin className="h-5 w-5" />} />
        </RowList>
      </Card>
    </section>
  );
}

function LegalLink({ icon, label, href }: { icon: React.ReactNode; label: string; href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center gap-3 px-4 py-2 text-sm">
      <span className="text-brand-600">{icon}</span>{label}
    </a>
  );
}
