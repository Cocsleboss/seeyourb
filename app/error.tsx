"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui";
import { t } from "@/lib/i18n";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <h1 className="text-xl font-bold">{t("errGeneric")}</h1>
      <Button onClick={reset} className="mt-6">{t("retry")}</Button>
    </main>
  );
}
