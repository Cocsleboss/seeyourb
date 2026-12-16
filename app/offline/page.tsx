"use client";

import { WifiOff } from "lucide-react";
import Link from "next/link";
import { t } from "@/lib/i18n";

export default function OfflinePage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-500 dark:bg-gray-800">
        <WifiOff className="h-8 w-8" />
      </div>
      <h1 className="text-xl font-bold">{t("offlineTitle")}</h1>
      <p className="mt-2 max-w-xs text-sm text-gray-500">{t("offlineMessage")}</p>
      <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand-600 px-5 font-semibold text-white">{t("retry")}</Link>
    </main>
  );
}
