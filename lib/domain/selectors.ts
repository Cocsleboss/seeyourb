import { dueInfo, nextBirthday, today, type BirthdayInfo, type DueKind } from "./dates";
import type { Contact } from "./people";
import type { IncomingInvite } from "./social";
import type { RdvStatus } from "./common";
import { compareNames, matchesAny } from "./text";

export function toRecontact(contacts: Contact[]): Contact[] {
  return contacts
    .filter((contact) => contact.seeSoon || dueInfo(contact).days <= 7)
    .sort((a, b) => Number(b.seeSoon) - Number(a.seeSoon) || dueInfo(a).days - dueInfo(b).days || compareNames(a.name, b.name));
}

export function onlyMarked(contact: Contact): boolean {
  return contact.seeSoon && dueInfo(contact).days > 7;
}

export function overdueCount(contacts: Contact[]): number {
  return contacts.filter((contact) => dueInfo(contact).kind === "overdue").length;
}

export function birthdaysToday(contacts: Contact[]): Contact[] {
  return contacts.filter((contact) => nextBirthday(contact.birthday)?.days === 0).sort((a, b) => compareNames(a.name, b.name));
}

export function birthdaysThisWeek(contacts: Contact[]): Array<[Contact, BirthdayInfo]> {
  return contacts
    .map((contact): [Contact, BirthdayInfo | null] => [contact, nextBirthday(contact.birthday)])
    .filter((entry): entry is [Contact, BirthdayInfo] => entry[1] !== null && entry[1].days >= 1 && entry[1].days <= 7)
    .sort((a, b) => a[1].days - b[1].days);
}

export interface DueGroups {
  overdue: Contact[];
  thisWeek: Contact[];
  upToDate: Contact[];
}

export function groupByDue(contacts: Contact[]): DueGroups {
  const sorted = [...contacts].sort((a, b) => dueInfo(a).days - dueInfo(b).days || compareNames(a.name, b.name));
  return {
    overdue: sorted.filter((contact) => dueInfo(contact).days < 0),
    thisWeek: sorted.filter((contact) => dueInfo(contact).days >= 0 && dueInfo(contact).days <= 7),
    upToDate: sorted.filter((contact) => dueInfo(contact).days > 7),
  };
}

export function contactMatches(contact: Contact, query: string): boolean {
  return matchesAny([contact.name, ...contact.categories, contact.notes], query);
}

export function usedCategories(contacts: Contact[]): string[] {
  return [...new Set(contacts.flatMap((contact) => contact.categories))].sort(compareNames);
}

export function groupOrdered<T, K>(items: Iterable<T>, key: (item: T) => K): Array<[K, T[]]> {
  const groups: Array<[K, T[]]> = [];
  for (const item of items) {
    const currentKey = key(item);
    const last = groups[groups.length - 1];
    if (last && last[0] === currentKey) last[1].push(item);
    else groups.push([currentKey, [item]]);
  }
  return groups;
}

export function invitesToAnswer(invites: IncomingInvite[], pollOpen: Set<string> = new Set()): IncomingInvite[] {
  const start = today().getTime();
  return invites.filter((invite) => invite.rdvStatus === ("valide" satisfies RdvStatus) || invite.appointmentAt.getTime() >= start || (invite.toRdvId !== null && pollOpen.has(invite.toRdvId)));
}

export type { DueKind };
