"use client";

import { CalendarDays, Clock3 } from "lucide-react";
import type { ChangeEvent, InputHTMLAttributes, ReactNode } from "react";
import { inputClasses } from "@/components/ui/Field";
import { t } from "@/lib/i18n";

export function PickerField({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-gray-500">{icon}</span>
      {children}
    </div>
  );
}

export function DateField({
  value,
  onChange,
  clearable = false,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> & {
  value: string;
  onChange: (value: string) => void;
  clearable?: boolean;
}) {
  const update = (event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value);
  return (
    <div className="flex items-center gap-2">
      <PickerField icon={<CalendarDays className="h-5 w-5" />}>
        <input {...props} type="date" value={value} onChange={update} className={`${inputClasses} pl-11`} />
      </PickerField>
      {clearable && value && (
        <button type="button" className="h-10 rounded-xl px-2 text-sm text-brand-600 dark:text-brand-300" onClick={() => onChange("")}>
          {t("clear")}
        </button>
      )}
    </div>
  );
}

export function TimeField({
  value,
  onChange,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> & {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <PickerField icon={<Clock3 className="h-5 w-5" />}>
      <input {...props} type="time" value={value} onChange={(event) => onChange(event.target.value)} className={`${inputClasses} pl-11`} />
    </PickerField>
  );
}
