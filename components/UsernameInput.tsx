"use client";

import { Check, LoaderCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Field, Input } from "@/components/ui";
import { normalizeUsername, usernameFormatError, usernameMax } from "@/lib/domain/text";
import { t } from "@/lib/i18n";
import { useUsernameAvailable } from "@/lib/data/queries";

export type UsernameState = "empty" | "invalid" | "checking" | "available" | "taken" | "unchanged" | "unknown";

/** Username field with live formatting and debounced availability validation. */
export function UsernameInput({
  id = "username",
  label,
  value,
  onChange,
  onState,
  current,
  required,
  autoFocus,
  disabled,
}: {
  id?: string;
  label?: string;
  value: string;
  onChange: (v: string) => void;
  onState?: (s: UsernameState) => void;
  /** nom d'utilisateur actuel de la personne (pas de vérification s'il est inchangé) */
  current?: string | null;
  required?: boolean;
  autoFocus?: boolean;
  disabled?: boolean;
}) {
  const [state, setState] = useState<UsernameState>("empty");
  const [delayedValue, setDelayedValue] = useState("");

  useEffect(() => {
    const formatError = value ? usernameFormatError(value) : null;
    if (!value) setState("empty");
    else if (current && value === current) setState("unchanged");
    else if (formatError) setState("invalid");
    else {
      setState("checking");
      const timer = window.setTimeout(() => setDelayedValue(value), 350);
      return () => window.clearTimeout(timer);
    }
  }, [value, current]);

  const check = useUsernameAvailable(delayedValue, delayedValue === value && state === "checking");

  useEffect(() => {
    if (delayedValue !== value || state !== "checking" || check.isPending) return;
    setState(check.isError ? "unknown" : check.data ? "available" : "taken");
  }, [delayedValue, value, state, check.isPending, check.isError, check.data]);

  useEffect(() => {
    onState?.(state);
  }, [state, onState]);

  const error = state === "taken" ? t("errUsernameTaken") : state === "invalid" && value.length > 0 ? usernameFormatError(value) : null;
  const hint = state === "available" ? t("usernameAvailable", { username: value }) : state === "unknown" ? t("usernameCheckFailed") : t("usernameHint");

  return (
    <Field label={label ?? t("usernameLabel")} htmlFor={id} required={required} error={error} hint={hint}>
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[16px] font-semibold text-gray-400">@</span>
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(normalizeUsername(e.target.value))}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="username"
          spellCheck={false}
          maxLength={usernameMax + 1}
          placeholder={t("usernamePlaceholder")}
          className="pl-9 pr-10"
          required={required}
          autoFocus={autoFocus}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2">
          {state === "checking" && <LoaderCircle className="h-4 w-4 animate-spin" />}
          {state === "available" && <Check className="h-5 w-5 text-emerald-600" />}
          {state === "taken" && <X className="h-5 w-5 text-red-500" />}
        </span>
      </div>
    </Field>
  );
}

/** Whether the current status allows submission. */
export function usernameOk(state: UsernameState): boolean {
  return state === "available" || state === "unchanged";
}
