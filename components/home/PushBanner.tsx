"use client";

import { Bell, BellOff, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { enablePush, isIos, isStandalone, pushState, type PushState } from "@/lib/push";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";
import { useToast } from "@/components/ui/Toast";

const dismissedKey = "seeu.push-banner-dismissed";

export function PushBanner() {
  const [permission, setPermission] = useState<PushState | null>(null);
  const [dismissed, setDismissed] = useState(true);
  const [busy, setBusy] = useState(false);
  const toast = useToast();

  useEffect(() => {
    setPermission(isIos() && !isStandalone() ? "needsInstall" : pushState());
    const at = Number(localStorage.getItem(dismissedKey) ?? 0);
    setDismissed(Date.now() - at < 7 * 24 * 60 * 60 * 1000);
  }, []);

  const enable = async () => {
    setBusy(true);
    try {
      const state = await enablePush();
      setPermission(state);
      if (state === "granted") toast.success(t("pushEnabledToast"));
      else if (state === "denied") toast.error(t("webPushBlocked"));
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  if (!permission || dismissed || permission === "granted" || permission === "unsupported") return null;
  const needsInstall = permission === "needsInstall";
  const blocked = permission === "denied";
  return (
    <Card className="relative mt-4 border-brand-200 bg-brand-50 dark:border-brand-900 dark:bg-brand-950/30">
      <button type="button" aria-label={t("close")} onClick={() => {
        localStorage.setItem(dismissedKey, String(Date.now()));
        setDismissed(true);
      }} className="absolute right-2 top-2 rounded-full p-1.5 text-gray-500 hover:bg-white dark:hover:bg-gray-800"><X className="h-4 w-4" /></button>
      <div className="flex items-start gap-3 pr-7">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-brand-700 dark:bg-gray-900 dark:text-brand-300">{blocked ? <BellOff className="h-5 w-5" /> : <Bell className="h-5 w-5" />}</span>
        <div className="min-w-0">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">{t(blocked ? "pushBlockedTitle" : "pushEnableTitle")}</h2>
          <p className="mt-1 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            {needsInstall
              ? t("webPushNeedsInstall")
              : blocked
                ? t("webPushBlocked")
                : t("pushEnableMessage")}
          </p>
          {!needsInstall && !blocked && <Button size="sm" className="mt-3" loading={busy} onClick={() => void enable()}><Bell className="h-4 w-4" />{t("enable")}</Button>}
        </div>
      </div>
    </Card>
  );
}
