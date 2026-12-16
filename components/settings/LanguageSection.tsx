"use client";

import { Globe2 } from "lucide-react";
import { Card, SectionTitle } from "@/components/ui/Card";
import { LanguagePicker } from "@/components/ui/LanguagePicker";
import { t } from "@/lib/i18n";

export function LanguageSection() {
  return (
    <section>
      <SectionTitle>{t("languageTitle")}</SectionTitle>
      <Card className="flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Globe2 className="h-5 w-5 text-brand-600" />{t("languageTitle")}
        </span>
        <LanguagePicker />
      </Card>
    </section>
  );
}
