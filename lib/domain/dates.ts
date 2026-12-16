import { addDays, addMonths as addMonthsFn, addWeeks, addYears, differenceInCalendarDays, format as formatDateFns, parseISO, startOfDay } from "date-fns";
import { currentLocale, t } from "@/lib/i18n";
import type { FrequencyUnit, HasDue } from "./common";
import { capitalize } from "./text";

export let clock: () => Date = () => new Date();

export function setClock(source: () => Date): void {
  clock = source;
}

export function resetClock(): void {
  clock = () => new Date();
}

export function dayOf(date: Date): Date {
  return startOfDay(date);
}

export function today(): Date {
  return dayOf(clock());
}

export function parseDay(iso: string): Date {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function dayIso(date: Date): string {
  return `${String(date.getFullYear()).padStart(4, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function calendarDaysBetween(a: Date, b: Date): number {
  return differenceInCalendarDays(dayOf(b), dayOf(a));
}

export function daysFromToday(day: Date | string): number {
  return calendarDaysBetween(today(), typeof day === "string" ? parseDay(day) : day);
}

export function addMonths(date: Date, months: number): Date {
  return addMonthsFn(date, months);
}

export function addFrequency(day: Date, value: number, unit: FrequencyUnit): Date {
  switch (unit) {
    case "days": return addDays(day, value);
    case "weeks": return addWeeks(day, value);
    case "months": return addMonths(day, value);
    case "years": return addYears(day, value);
    case "never": return new Date(9999, 11, 31);
  }
}

export type DueKind = "overdue" | "today" | "soon" | "ok" | "none";

export interface DueInfo {
  kind: DueKind;
  days: number;
  label: string;
  short: string;
  dueDate: string;
}

export type { HasDue } from "./common";

export const noDueDate = "9999-12-31";

export function effectiveDueDate(contact: HasDue): string {
  return contact.snoozeUntil !== null && contact.snoozeUntil > contact.nextDueDate ? contact.snoozeUntil : contact.nextDueDate;
}

export function dueInfo(contact: HasDue): DueInfo {
  if (contact.nextDueDate >= noDueDate) {
    return { kind: "none", days: 1 << 30, dueDate: noDueDate, label: t("noReminder"), short: t("noReminderShort") };
  }
  const dueDate = effectiveDueDate(contact);
  const days = daysFromToday(dueDate);
  if (days < 0) return { kind: "overdue", days, dueDate, label: t("dueOverdue", { duration: humanizeDays(-days) }), short: `-${shortDays(-days)}` };
  if (days === 0) return { kind: "today", days: 0, dueDate, label: t("dueToday"), short: t("dueTodayShort") };
  return {
    kind: days <= 7 ? "soon" : "ok",
    days,
    dueDate,
    label: t("dueIn", { duration: humanizeDays(days) }),
    short: shortDays(days),
  };
}

function jsRound(value: number): number {
  return Math.floor(value + 0.5);
}

export function humanizeDays(value: number): string {
  const days = Math.abs(value);
  if (days < 14) return t("nDays", { n: days });
  if (days < 60) return t("nWeeks", { n: jsRound(days / 7) });
  if (days < 350) return t("nMonths", { n: Math.max(2, jsRound(days / 30.44)) });
  const years = Math.floor(days / 365.25);
  const rest = days - years * 365.25;
  if (years >= 1 && rest >= 140 && rest < 230) return t("nYearsHalf", { n: years });
  return t("nYears", { n: Math.max(1, jsRound(days / 365.25)) });
}

export function shortDays(value: number): string {
  const days = Math.abs(value);
  if (days < 14) return t("shortDays", { n: days });
  if (days < 60) return t("shortWeeks", { n: jsRound(days / 7) });
  if (days < 350) return t("shortMonths", { n: Math.max(2, jsRound(days / 30.44)) });
  return t("shortYears", { n: Math.max(1, jsRound(days / 365.25)) });
}

export function frequencyLabel(value: number, unit: FrequencyUnit): string {
  switch (unit) {
    case "days": return t("everyDays", { n: value });
    case "weeks": return t("everyWeeks", { n: value });
    case "months": return t("everyMonths", { n: value });
    case "years": return t("everyYears", { n: value });
    case "never": return t("noReminder");
  }
}

export function unitLabel(unit: FrequencyUnit, value: number): string {
  switch (unit) {
    case "days": return t("unitDays", { n: value, jour: "", jours: "" });
    case "weeks": return t("unitWeeks", { n: value, semaine: "", semaines: "" });
    case "months": return t("unitMonths", { n: value, mois: "" });
    case "years": return t("unitYears", { n: value, an: "", ans: "" });
    case "never": return t("freqNever");
  }
}

function intl(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(currentLocale(), options).format(date);
}

export function formatDate(date: Date): string {
  return intl(date, { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateShort(date: Date): string {
  const options: Intl.DateTimeFormatOptions = date.getFullYear() === clock().getFullYear()
    ? { day: "numeric", month: "short" }
    : { day: "numeric", month: "short", year: "numeric" };
  return intl(date, options);
}

export function formatDateMedium(date: Date): string {
  return intl(date, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export function formatDateLong(date: Date): string {
  return intl(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function formatDayMonth(date: Date): string {
  return capitalize(intl(date, { weekday: "long", day: "numeric", month: "long" }));
}

export function formatTime(date: Date): string {
  return intl(date, { hour: "numeric", minute: "2-digit" });
}

export function formatDayTime(date: Date): string {
  return t("dayAtTime", { day: formatDayMonth(date), time: formatTime(date) });
}

export function monthShort(date: Date): string {
  return intl(date, { month: "short" }).replace(/\./g, "").toLocaleUpperCase(currentLocale());
}

export function monthLabel(date: Date): string {
  return capitalize(intl(date, { month: "long", year: "numeric" }));
}

export function relativeDayLabel(date: Date): string {
  const diff = calendarDaysBetween(today(), date);
  if (diff === 0) return t("today");
  if (diff === 1) return t("tomorrow");
  if (diff === -1) return t("yesterday");
  return formatDayMonth(date);
}

export function nextQuarterHour(from = clock()): Date {
  const base = new Date(from.getFullYear(), from.getMonth(), from.getDate(), from.getHours());
  const quarter = Math.ceil((from.getMinutes() + 1) / 15) * 15;
  return new Date(base.getTime() + quarter * 60_000);
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function birthdayInYear(birthday: Date, year: number): Date {
  if (birthday.getMonth() === 1 && birthday.getDate() === 29 && !isLeapYear(year)) return new Date(year, 1, 28);
  return new Date(year, birthday.getMonth(), birthday.getDate());
}

export interface BirthdayInfo {
  days: number;
  age: number;
}

export function birthdayShowAge(info: BirthdayInfo): boolean {
  return info.age >= 1 && info.age <= 119;
}

export function nextBirthday(birthday: string | Date | null): BirthdayInfo | null {
  if (birthday === null) return null;
  const date = typeof birthday === "string" ? parseDay(birthday) : birthday;
  const current = today();
  let next = birthdayInYear(date, current.getFullYear());
  if (next < current) next = birthdayInYear(date, current.getFullYear() + 1);
  return { days: calendarDaysBetween(current, next), age: next.getFullYear() - date.getFullYear() };
}

export function greeting(at = clock()): string {
  const hour = at.getHours();
  if (hour < 5) return t("greetingNight");
  if (hour < 12) return t("greetingMorning");
  if (hour < 18) return t("greetingAfternoon");
  return t("greetingEvening");
}

export function dateKey(date: Date): string {
  return formatDateFns(date, "yyyy-MM-dd");
}

export function parseDateString(value: string): Date {
  return parseISO(value);
}
