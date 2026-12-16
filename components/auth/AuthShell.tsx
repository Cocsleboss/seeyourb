import type { ReactNode } from "react";
import { t } from "@/lib/i18n";
import { SeeULogo } from "@/components/ui/Logo";

/** Shared heading and brand treatment for authentication screens. */
export function AuthShell({
  children,
  title = "SeeU",
  subtitle,
}: {
  children: ReactNode;
  title?: string;
  subtitle?: string;
}) {
  return (
    <main
      className="flex min-h-dvh flex-col items-center justify-center px-5"
      style={{ paddingTop: "max(2.5rem, env(safe-area-inset-top))", paddingBottom: "max(2.5rem, env(safe-area-inset-bottom))" }}
    >
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <SeeULogo size={72} className="shadow-lg" />
          <h1 className="mt-4 text-2xl font-bold text-gray-900 dark:text-gray-100">{title}</h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{subtitle ?? t("tagline")}</p>
        </div>
        {children}
        <p className="mt-8 text-center text-xs text-gray-400 dark:text-gray-500">
          {t("privacyFooter")}
        </p>
      </div>
    </main>
  );
}
