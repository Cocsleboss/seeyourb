"use client";

import { LoaderCircle, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, Sheet } from "@/components/ui";
import { config } from "@/lib/config";
import { t } from "@/lib/i18n";

declare global {
  interface Window {
    turnstile?: {
      render: (target: HTMLElement, options: {
        sitekey: string;
        callback: (token: string) => void;
        "error-callback": () => void;
      }) => string;
    };
  }
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let turnstileLoad: Promise<void> | null = null;

function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (turnstileLoad) return turnstileLoad;
  turnstileLoad = new Promise((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_URL}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = SCRIPT_URL;
      script.async = true;
      script.defer = true;
      document.head.append(script);
    }
    script.addEventListener("load", () => window.turnstile ? resolve() : reject(new Error("Turnstile unavailable")), { once: true });
    script.addEventListener("error", () => reject(new Error("Turnstile failed to load")), { once: true });
  });
  return turnstileLoad.catch((error: unknown) => {
    turnstileLoad = null;
    document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_URL}"]`)?.remove();
    throw error;
  });
}

export function CaptchaSheet({
  open,
  onClose,
  onToken,
}: {
  open: boolean;
  onClose: () => void;
  onToken: (token: string) => void;
}) {
  const target = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!open || !target.current || !config.turnstileSiteKey) return;
    let active = true;
    setFailed(false);
    setReady(false);
    void loadTurnstile().then(() => {
      if (!active || !target.current || !window.turnstile) return;
      setReady(true);
      target.current.replaceChildren();
      window.turnstile.render(target.current, {
        sitekey: config.turnstileSiteKey,
        callback: (token) => {
          if (active) onToken(token);
        },
        "error-callback": () => {
          if (active) setFailed(true);
        },
      });
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => {
      active = false;
    };
  }, [open, attempt, onToken]);

  return (
    <Sheet open={open} onClose={onClose} title={t("captchaTitle")}>
      <p className="mb-4 text-sm text-gray-600 dark:text-gray-300">{t("captchaText")}</p>
      {failed ? (
        <div className="space-y-3">
          <p role="alert" className="text-sm text-red-600 dark:text-red-300">{t("errCaptcha")}</p>
          <Button full variant="secondary" onClick={() => setAttempt((value) => value + 1)}>
            <RefreshCw className="h-4 w-4" />{t("retry")}
          </Button>
        </div>
      ) : (
        <div className="flex min-h-20 items-center justify-center">
          <div ref={target} />
          {!ready && <LoaderCircle aria-hidden className="h-5 w-5 animate-spin text-gray-500" />}
        </div>
      )}
    </Sheet>
  );
}
