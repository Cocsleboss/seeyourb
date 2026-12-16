"use client";

import { Check, Copy, Link2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";

export function CopyLinkBox({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  return (
    <button type="button" onClick={() => void copy()} className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left ${copied ? "bg-emerald-100 dark:bg-emerald-900/40" : "bg-gray-100 dark:bg-gray-800"}`}>
      <Link2 className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-300" />
      <span className="min-w-0 flex-1 break-all text-sm">{link}</span>
      {copied ? <Check className="h-4 w-4 shrink-0 text-emerald-600" /> : <Copy className="h-4 w-4 shrink-0 text-gray-500" />}
    </button>
  );
}

export function CopyLinkButton({ link, label }: { link: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  return (
    <Button variant="secondary" onClick={() => void copy()}>
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {copied ? t("copied") : label ?? t("copyLink")}
    </Button>
  );
}
