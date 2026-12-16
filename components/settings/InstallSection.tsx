"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, SectionTitle } from "@/components/ui/Card";
import { isIos, isStandalone } from "@/lib/push";
import { appVersion } from "@/lib/config";
import { currentLanguage, t } from "@/lib/i18n";
import { requestInstall, subscribeInstallPrompt } from "@/lib/install-prompt";
import { errorMessage } from "@/lib/errors";
import { useToast } from "@/components/ui/Toast";

export function InstallSection() {
  const router = useRouter();
  const toast = useToast();
  const [installReady, setInstallReady] = useState(false);
  const [ios, setIos] = useState(false);
  const [promptAvailable, setPromptAvailable] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setInstallReady(!isStandalone());
    setIos(isIos());
    return subscribeInstallPrompt(setPromptAvailable);
  }, []);

  const install = async () => {
    setBusy(true);
    try {
      await requestInstall();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <SectionTitle>{t("application")}</SectionTitle>
      <Card className="space-y-2">
        {installReady && (
          <div className="rounded-xl border border-brand-200 bg-brand-50 p-3 dark:border-brand-900 dark:bg-brand-950/30">
            <p className="font-semibold">{t("webInstallTitle")}</p>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">{t("webInstallText")}</p>
            {promptAvailable ? (
              <Button size="sm" className="mt-3" loading={busy} onClick={() => void install()}>
                {t("webInstallButton")}
              </Button>
            ) : (
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                {t(ios ? "webInstallIos" : "webInstallMenu")}
              </p>
            )}
          </div>
        )}
        <Button full variant="ghost" onClick={() => router.push("/welcome")}>
          <GraduationCap className="h-4 w-4" />{t("tutoReplay")}
        </Button>
        <p className="px-3 text-xs text-gray-500">{t("tutoReplaySub")}</p>
        <p className="text-xs text-gray-500">{t("version")} · {appVersion} · {currentLanguage()}</p>
      </Card>
    </section>
  );
}
