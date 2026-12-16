"use client";

import Link from "next/link";
import { t } from "@/lib/i18n";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="text-6xl font-black text-brand-600">404</p>
      <h1 className="mt-2 text-xl font-bold">{t("pageNotFound")}</h1>
      <p className="mt-1 text-sm text-gray-500">{t("pageNotFoundMessage")}</p>
      <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-xl bg-brand-600 px-5 font-semibold text-white">{t("backHome")}</Link>
    </main>
  );
}
