"use client";

import { Check, Globe2 } from "lucide-react";
import { LANGUAGES, type Language } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { useLanguage } from "@/lib/i18n/I18nProvider";
import { Sheet } from "@/components/ui/Sheet";
import { useState } from "react";

export function LanguagePicker() {
  const { language, choice, setChoice } = useLanguage();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">
        <Globe2 className="h-4 w-4" />{LANGUAGES[language]}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("languageTitle")}>
        <div className="space-y-1 pb-2">
          <button type="button" onClick={() => { void setChoice(null); setOpen(false); }} className="flex min-h-12 w-full items-center justify-between rounded-xl px-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800">
            <span>{t("languageSystem")}</span>{choice === null && <Check className="h-5 w-5 text-brand-600" />}
          </button>
          {(Object.entries(LANGUAGES) as [Language, string][]).map(([code, label]) => (
            <button key={code} type="button" onClick={() => { void setChoice(code); setOpen(false); }} className="flex min-h-12 w-full items-center justify-between rounded-xl px-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800">
              <span>{label}</span>{choice === code && <Check className="h-5 w-5 text-brand-600" />}
            </button>
          ))}
        </div>
      </Sheet>
    </>
  );
}
