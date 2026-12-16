"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Chip } from "@/components/ui/Chip";
import { Field, Input, Select } from "@/components/ui/Field";
import type { FrequencyUnit } from "@/lib/domain/common";
import { categorySuggestions, frequencyPresetLabel, frequencyPresets } from "@/lib/domain/people";
import { normalizeText } from "@/lib/domain/text";
import { t } from "@/lib/i18n";

export function FrequencyPicker({ value, unit, onChange }: { value: number; unit: FrequencyUnit; onChange: (value: number, unit: FrequencyUnit) => void }) {
  const [custom, setCustom] = useState(!frequencyPresets.some((preset) => preset.value === value && preset.unit === unit) && unit !== "never");
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {frequencyPresets.map((preset) => (
          <Chip key={`${preset.value}-${preset.unit}`} active={!custom && value === preset.value && unit === preset.unit} onClick={() => { setCustom(false); onChange(preset.value, preset.unit); }}>
            {frequencyPresetLabel(preset.value, preset.unit)}
          </Chip>
        ))}
        <Chip active={custom} onClick={() => { setCustom(true); if (unit === "never") onChange(1, "months"); }}>{t("freqCustom")}</Chip>
        <Chip active={!custom && unit === "never"} onClick={() => { setCustom(false); onChange(1, "never"); }}>{t("freqNever")}</Chip>
      </div>
      {custom && (
        <div className="flex gap-2">
          <Input type="number" min={1} max={9999} value={value || ""} aria-label={t("freqCustom")} onChange={(event) => onChange(Number(event.target.value), unit)} className="w-24" />
          <Select aria-label={t("freqCustom")} value={unit === "never" ? "months" : unit} onChange={(event) => onChange(value, event.target.value as Exclude<FrequencyUnit, "never">)}>
            <option value="days">{t("unitDays", { n: 1, jour: "", jours: "" })}</option>
            <option value="weeks">{t("unitWeeks", { n: 1, semaine: "", semaines: "" })}</option>
            <option value="months">{t("unitMonths", { n: 1, mois: "" })}</option>
            <option value="years">{t("unitYears", { n: 1, an: "", ans: "" })}</option>
          </Select>
        </div>
      )}
    </div>
  );
}

export function CategoryPicker({ selected, onChange, known = [] }: { selected: string[]; onChange: (categories: string[]) => void; known?: string[] }) {
  const [adding, setAdding] = useState(false);
  const [customValue, setCustomValue] = useState("");
  const options = [...categorySuggestions(), ...known, ...selected].filter((value, index, list) =>
    list.findIndex((other) => normalizeText(other) === normalizeText(value)) === index,
  );
  const toggle = (category: string) => {
    const present = selected.some((item) => normalizeText(item) === normalizeText(category));
    onChange(present ? selected.filter((item) => normalizeText(item) !== normalizeText(category)) : [...selected, category]);
  };
  const addCustom = () => {
    const category = customValue.trim().slice(0, 40);
    if (category && !selected.some((item) => normalizeText(item) === normalizeText(category))) onChange([...selected, category]);
    setCustomValue("");
    setAdding(false);
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {options.map((category) => <Chip key={category} active={selected.some((item) => normalizeText(item) === normalizeText(category))} onClick={() => toggle(category)}>{category}</Chip>)}
        <Chip active={adding} onClick={() => setAdding((value) => !value)}><Plus className="h-4 w-4" />{t("categoryOther")}</Chip>
      </div>
      {adding && (
        <Field label={t("categoryOther")} htmlFor="custom-category">
          <div className="flex gap-2">
            <Input id="custom-category" value={customValue} maxLength={40} onChange={(event) => setCustomValue(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); addCustom(); } }} />
            <button type="button" className="rounded-xl bg-brand-600 px-4 font-semibold text-white" onClick={addCustom}>{t("add")}</button>
          </div>
        </Field>
      )}
    </div>
  );
}
