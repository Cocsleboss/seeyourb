"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Clock3, Star } from "lucide-react";
import { ContactKindLine } from "@/components/shared/ContactRow";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { DateField } from "@/components/ui/Forms";
import { ErrorCard } from "@/components/ui/Feedback";
import { Field, Input, Textarea } from "@/components/ui/Field";
import { FrequencyPicker } from "@/components/ui/Pickers";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { useContactActions } from "@/components/contacts/hooks";
import { useContacts } from "@/lib/data/queries";
import { errorMessage } from "@/lib/errors";
import type { Contact, FrequencyUnit } from "@/lib/domain/models";
import { addFrequency, dayIso, formatDate, formatDateLong, today } from "@/lib/domain/dates";
import { contactMatches } from "@/lib/domain/selectors";
import { compareNames } from "@/lib/domain/text";
import { t } from "@/lib/i18n";

export function MarkSeenSheet({ contact, open, onClose }: { contact: Contact; open: boolean; onClose(): void }) {
  const [date, setDate] = useState(() => dayIso(today()));
  const [notes, setNotes] = useState("");
  const toast = useToast();
  const { seen } = useContactActions();
  useEffect(() => {
    if (open) {
      setDate(dayIso(today()));
      setNotes("");
    }
  }, [open]);

  const save = async () => {
    try {
      await seen.mutateAsync({ contactId: contact.id, date: new Date(`${date}T12:00:00`), notes });
      toast.success(t("meetingSaved", { name: contact.name }));
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("markSeenTitle", { name: contact.name })}>
      <div className="space-y-4">
        <Field label={t("whenDidYouSee")} required>
          <DateField value={date} max={dayIso(today())} onChange={setDate} />
        </Field>
        <Field label={t("noteOptional")}>
          <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder={t("noteHint")} rows={3} />
        </Field>
        <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">{t("markSeenHelp")}</p>
        <Button full size="lg" loading={seen.isPending} onClick={save}>
          <CalendarDays className="h-5 w-5" />{t("saveMeeting")}
        </Button>
      </div>
    </Sheet>
  );
}

export function SnoozeSheet({ contact, open, onClose }: { contact: Contact; open: boolean; onClose(): void }) {
  const [custom, setCustom] = useState("");
  const toast = useToast();
  const { snooze } = useContactActions();
  const now = today();
  useEffect(() => {
    if (open) setCustom("");
  }, [open]);
  const options = [
    { label: t("nDays", { n: 3 }), date: addFrequency(now, 3, "days") },
    { label: t("nWeeks", { n: 1 }), date: addFrequency(now, 1, "weeks") },
    { label: t("nWeeks", { n: 2 }), date: addFrequency(now, 2, "weeks") },
    { label: t("nMonths", { n: 1 }), date: addFrequency(now, 1, "months") },
  ];

  const apply = async (until: Date) => {
    try {
      await snooze.mutateAsync({ contactId: contact.id, until: dayIso(until) });
      toast.success(t("snoozedUntil", { date: formatDate(until) }));
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("snoozeTitle", { name: contact.name })}>
      <div className="space-y-4">
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("remindMeIn")}</p>
        <div className="grid grid-cols-2 gap-2">
          {options.map(({ label, date }) => (
            <Button key={label} variant="secondary" disabled={snooze.isPending} onClick={() => void apply(date)}>{label}</Button>
          ))}
        </div>
        <Field label={t("orOnDate")}>
          <DateField value={custom} min={dayIso(now)} onChange={setCustom} />
        </Field>
        <Button full loading={snooze.isPending} disabled={!custom} onClick={() => void apply(new Date(`${custom}T12:00:00`))}>
          <Clock3 className="h-5 w-5" />{t("snooze")}
        </Button>
      </div>
    </Sheet>
  );
}

export function FrequencySheet({ contact, open, onClose }: { contact: Contact; open: boolean; onClose(): void }) {
  const [value, setValue] = useState(contact.frequencyValue);
  const [unit, setUnit] = useState<FrequencyUnit>(contact.frequencyUnit);
  const toast = useToast();
  const { frequency } = useContactActions();
  useEffect(() => {
    if (open) {
      setValue(contact.frequencyValue);
      setUnit(contact.frequencyUnit);
    }
  }, [contact.frequencyUnit, contact.frequencyValue, open]);
  const start = contact.lastMeetingDate ? new Date(`${contact.lastMeetingDate}T12:00:00`) : contact.addedOn ? new Date(`${contact.addedOn}T12:00:00`) : today();
  const next = addFrequency(start, value > 0 ? value : 1, unit);
  const valid = Number.isInteger(value) && value >= 1;

  const save = async () => {
    try {
      await frequency.mutateAsync({ contactId: contact.id, value, unit });
      toast.success(t("frequencyUpdated"));
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("editFrequency")}>
      <div className="space-y-4">
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("frequencySheetSub", { name: contact.name })}</p>
        <FrequencyPicker value={value} unit={unit} onChange={(v, u) => { setValue(v); setUnit(u); }} />
        <p className={`text-sm leading-relaxed ${valid ? "text-gray-500 dark:text-gray-400" : "text-red-600"}`}>
          {!valid ? t("frequencyMin") : unit === "never" ? t("noReminderHelp") : `${t("nextDue")}: ${formatDateLong(next)}`}
        </p>
        <Button full size="lg" loading={frequency.isPending} disabled={!valid} onClick={save}>{t("save")}</Button>
      </div>
    </Sheet>
  );
}

export function SeeSoonSheet({ open, onClose, excludeIds = [] }: { open: boolean; onClose(): void; excludeIds?: string[] }) {
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const contacts = useContacts();
  const { seeSoon } = useContactActions();
  const toast = useToast();
  const excluded = useMemo(() => new Set(excludeIds), [excludeIds]);
  const all = (contacts.data ?? [])
    .filter((contact) => !excluded.has(contact.id))
    .sort((a, b) => compareNames(a.name, b.name));
  const shown = all.filter((contact) => contactMatches(contact, query));

  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  const add = async (contact: Contact) => {
    setBusyId(contact.id);
    try {
      await seeSoon.mutateAsync({ contactId: contact.id, value: true });
      toast.success(t("addedToSeeSoon", { name: contact.name }));
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("seeSoonTitle")}>
      <div className="space-y-3">
        <p className="text-sm text-gray-500 dark:text-gray-400">{t("seeSoonSub")}</p>
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchContact")} />
        {contacts.isLoading && <p className="text-sm text-gray-500">{t("loading")}</p>}
        {contacts.isError && <ErrorCard error={contacts.error} onRetry={() => void contacts.refetch()} />}
        {contacts.isSuccess && shown.length === 0 && (
          <p className="py-6 text-center text-sm text-gray-500">{t(all.length === 0 ? "allAlreadyInList" : "noMatchingContact")}</p>
        )}
        {shown.map((contact) => (
          <button
            key={contact.id}
            type="button"
            disabled={busyId !== null}
            onClick={() => void add(contact)}
            className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-gray-50 disabled:opacity-50 dark:hover:bg-gray-800"
          >
            <Avatar name={contact.name} path={contact.photoPath} userId={contact.linkedUserId} size={40} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{contact.name}</span>
              <ContactKindLine linkedUserId={contact.linkedUserId} categories={contact.categories} />
            </span>
            {busyId === contact.id ? <span className="text-xs text-gray-500">{t("loading")}</span> : <Star className="h-5 w-5 text-violet-600" />}
          </button>
        ))}
      </div>
    </Sheet>
  );
}
