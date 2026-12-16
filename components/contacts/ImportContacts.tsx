"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { BookUser, Check, FileUp, X } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button, IconButton } from "@/components/ui/Button";
import { Card, RowList } from "@/components/ui/Card";
import { DateField } from "@/components/ui/Forms";
import { ErrorCard, InfoBox } from "@/components/ui/Feedback";
import { Field, Input } from "@/components/ui/Field";
import { CategoryPicker, FrequencyPicker } from "@/components/ui/Pickers";
import { TopBar } from "@/components/ui/TopBar";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { useContactActions } from "@/components/contacts/hooks";
import { contactPickerSupported, pickPhoneContacts } from "@/lib/contactPicker";
import { readVcfFiles } from "@/lib/vcard";
import { useContacts } from "@/lib/data/queries";
import { dedupeImported, type ImportedContact } from "@/lib/domain/contactImport";
import { dayIso, formatDate, frequencyLabel, parseDay, today } from "@/lib/domain/dates";
import { compareNames, matchesAny } from "@/lib/domain/text";
import type { ContactInput, FrequencyUnit } from "@/lib/domain/models";
import { AppError, errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";

type Step = "source" | "review" | "confirm";
interface Choice {
  value: number;
  unit: FrequencyUnit;
  categories: string[];
  lastMeeting: string;
}
export function ImportContacts() {
  const router = useRouter();
  const toast = useToast();
  const contacts = useContacts();
  const { bulkCreate } = useContactActions();
  const fileInput = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>("source");
  const [phoneBook, setPhoneBook] = useState<ImportedContact[] | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const [denied, setDenied] = useState(false);
  const [reading, setReading] = useState(false);
  const [queue, setQueue] = useState<ImportedContact[]>([]);
  const [index, setIndex] = useState(0);
  const [choices, setChoices] = useState<Map<string, Choice | null>>(new Map());
  const [current, setCurrent] = useState<Choice>({ value: 1, unit: "never", categories: [], lastMeeting: "" });
  const [alreadyThere, setAlreadyThere] = useState(0);
  const [duplicates, setDuplicates] = useState(0);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const currentPerson = queue[index];
  const kept = useMemo(() => queue.filter((person) => choices.get(person.key) !== null), [choices, queue]);
  const visibleSource = (phoneBook ?? []).filter((person) => matchesAny([person.name, person.phone, person.email], query));
  const allVisibleSelected = visibleSource.length > 0 && visibleSource.every((person) => selected.has(person.key));
  const hasContactPicker = contactPickerSupported();

  const readPhoneBook = async () => {
    setDenied(false);
    setReading(true);
    try {
      const imported = await pickPhoneContacts();
      setPhoneBook(imported.sort((a, b) => compareNames(a.name, b.name)));
    } catch (error) {
      if (error instanceof AppError && /blocked|unavailable/i.test(error.message)) setDenied(true);
      toast.error(errorMessage(error));
    } finally {
      setReading(false);
    }
  };

  const readVCard = async (files: File[]) => {
    if (!files.length) return;
    try {
      const imported = (await readVcfFiles(files)).sort((a, b) => compareNames(a.name, b.name));
      setPhoneBook(imported);
      setSelected(new Set());
      setQuery("");
      setStep("source");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const startReview = () => {
    if (!phoneBook || !contacts.data) return;
    const result = dedupeImported(phoneBook.filter((person) => selected.has(person.key)), contacts.data);
    setAlreadyThere(result.alreadyThere);
    setDuplicates(result.duplicates);
    setQueue(result.fresh);
    setChoices(new Map());
    setIndex(0);
    setCurrent({ value: 1, unit: "never", categories: [], lastMeeting: "" });
    if (!result.fresh.length) {
      toast.info(t("importAllThere"));
      return;
    }
    setStep("review");
  };

  const decide = (add: boolean) => {
    const person = currentPerson;
    if (!person) return;
    setChoices((old) => new Map(old).set(person.key, add ? { ...current, categories: [...current.categories] } : null));
    if (index + 1 >= queue.length) setStep("confirm");
    else {
      const next = queue[index + 1];
      const saved = choices.get(next.key);
      if (saved) setCurrent({ ...saved, categories: [...saved.categories] });
      setIndex(index + 1);
    }
  };

  const goBack = () => {
    if (step === "confirm") {
      setStep("review");
      return;
    }
    if (step === "review" && index > 0) {
      const previous = queue[index - 1];
      const saved = choices.get(previous.key);
      if (saved) setCurrent({ ...saved, categories: [...saved.categories] });
      setIndex(index - 1);
      return;
    }
    if (step === "review") {
      setStep("source");
      return;
    }
    router.back();
  };

  const chooseBulk = (add: boolean) => {
    const next = new Map(choices);
    for (let cursor = index; cursor < queue.length; cursor++) {
      next.set(queue[cursor].key, add ? { ...current, categories: [...current.categories] } : null);
    }
    setChoices(next);
    setBulkOpen(false);
    setStep("confirm");
  };

  const importChosen = async () => {
    const inputs: ContactInput[] = kept.flatMap((person) => {
      const choice = choices.get(person.key);
      if (!choice) return [];
      return [{
        name: person.name,
        phone: person.phone,
        email: person.email,
        birthday: person.birthday,
        notes: person.notes,
        categories: choice.categories,
        lastMeetingDate: choice.lastMeeting || null,
        frequencyValue: choice.value,
        frequencyUnit: choice.unit,
      }];
    });
    setSaving(true);
    try {
      const count = await bulkCreate.mutateAsync(inputs);
      toast.success(t("nImported", { n: count }));
      router.replace("/contacts");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const stepIndex = step === "source" ? 0 : step === "review" ? 1 : 2;
  return (
    <>
      <TopBar title={t("importContacts")} subtitle={t("stepOf", { n: stepIndex + 1 })} onBack={goBack} back helpTips={["importPick", "importFrequency"]} />
      {step === "source" ? (
        <main className="mx-auto max-w-2xl space-y-4 px-4 pb-8 pt-4">
          {!phoneBook ? (
            <section className="space-y-4">
              <Card className="space-y-3 text-center">
                <BookUser className="mx-auto h-10 w-10 text-brand-600 dark:text-brand-300" />
                <h2 className="font-semibold">{t("fromAddressBook")}</h2>
                <p className="text-sm leading-relaxed text-gray-500 dark:text-gray-400">{t("fromAddressBookHelp")}</p>
                {hasContactPicker && (
                  <Button size="lg" full loading={reading} onClick={() => void readPhoneBook()}>
                    <BookUser className="h-5 w-5" />{t("accessMyContacts")}
                  </Button>
                )}
                <Button variant="secondary" full onClick={() => fileInput.current?.click()}><FileUp className="h-5 w-5" />{t("importFromPhone")}</Button>
                <input
                  ref={fileInput}
                  type="file"
                  accept=".vcf,text/vcard,text/x-vcard"
                  multiple
                  className="hidden"
                  onChange={(event) => void readVCard(Array.from(event.target.files ?? []))}
                />
              </Card>
              {denied && <InfoBox><div className="space-y-1"><strong>{t("contactsAccessDenied")}</strong><p>{t("importReadFailed")}</p></div></InfoBox>}
              {contacts.isError && <ErrorCard error={contacts.error} onRetry={() => void contacts.refetch()} />}
            </section>
          ) : (
            <>
              <div className="relative">
                <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchEllipsis")} />
              </div>
              <div className="flex items-center justify-between gap-2 text-sm text-gray-500">
                <span>{t("nContacts", { n: phoneBook.length })} · {t("nChosen", { n: selected.size })}</span>
                <Button size="sm" variant="ghost" onClick={() => setSelected((old) => {
                  const next = new Set(old);
                  if (allVisibleSelected) visibleSource.forEach((person) => next.delete(person.key));
                  else visibleSource.forEach((person) => next.add(person.key));
                  return next;
                })}>{t(allVisibleSelected ? "deselectAll" : "selectAll")}</Button>
              </div>
              {contacts.isError && <ErrorCard error={contacts.error} onRetry={() => void contacts.refetch()} />}
              {contacts.isLoading && <p className="text-sm text-gray-500">{t("loading")}</p>}
              <Card className="p-0"><RowList>
                {visibleSource.map((person) => (
                  <label key={person.key} className="flex min-h-[64px] cursor-pointer items-center gap-3 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <input type="checkbox" checked={selected.has(person.key)} onChange={(event) => setSelected((old) => {
                      const next = new Set(old);
                      event.target.checked ? next.add(person.key) : next.delete(person.key);
                      return next;
                    })} className="h-5 w-5 accent-brand-600" />
                    <Avatar name={person.name} size={40} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{person.name}</span>
                      {(person.phone || person.email) && <span className="block truncate text-xs text-gray-500">{person.phone ?? person.email}</span>}
                    </span>
                  </label>
                ))}
                {!visibleSource.length && <p className="p-6 text-center text-sm text-gray-500">{t("noResults")}</p>}
              </RowList></Card>
            </>
          )}
        </main>
      ) : step === "review" && currentPerson ? (
        <main className="mx-auto max-w-2xl space-y-4 px-4 pb-8 pt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-800">
            <div className="h-full bg-brand-600" style={{ width: `${((index + 1) / queue.length) * 100}%` }} />
          </div>
          <div className="flex items-center justify-between gap-2 text-sm text-gray-500">
            <span>{t("contactNofM", { n: index + 1, nTotal: queue.length })}</span>
            {!!(alreadyThere + duplicates) && <span className="text-xs">{t("duplicatesSkipped", { n: alreadyThere + duplicates })}</span>}
          </div>
          <Card className="flex items-center gap-3">
            <Avatar name={currentPerson.name} size={54} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-lg font-bold">{currentPerson.name}</span>
              {[
                currentPerson.phone,
                currentPerson.email,
                currentPerson.birthday
                  ? t("bornOn", { date: formatDate(parseDay(currentPerson.birthday)) })
                  : null,
              ].filter(Boolean).map((text) => (
                <span key={text} className="block truncate text-sm text-gray-500">{text}</span>
              ))}
            </span>
          </Card>
          <Field label={t("frequency")} error={current.value < 1 ? t("frequencyMin") : null}>
            <FrequencyPicker value={current.value} unit={current.unit} onChange={(value, unit) => setCurrent((old) => ({ ...old, value, unit }))} />
          </Field>
          <Field label={t("categories")}>
            <CategoryPicker
              selected={current.categories}
              known={contacts.data?.flatMap((contact) => contact.categories) ?? []}
              onChange={(categories) => setCurrent((old) => ({ ...old, categories }))}
            />
          </Field>
          <Field label={t("lastMeeting")} hint={t("optional")}>
            <DateField
              value={current.lastMeeting}
              max={dayIso(today())}
              clearable
              placeholder={t("noMeetingRecorded")}
              onChange={(lastMeeting) => setCurrent((old) => ({ ...old, lastMeeting }))}
            />
          </Field>
          {queue.length - index > 1 && (
            <Button full variant="ghost" onClick={() => setBulkOpen(true)}>
              {t("restAtOnce", { n: queue.length - index - 1 })}
            </Button>
          )}
        </main>
      ) : (
        <main className="mx-auto max-w-2xl space-y-3 px-4 pb-8 pt-4">
          <p className="font-semibold">
            {kept.length ? t("nKept", { n: kept.length }) : t("noneKept")}
            {kept.length < queue.length ? ` · ${t("nIgnored", { n: queue.length - kept.length })}` : ""}
          </p>
          {kept.length > 0 && <Card className="p-0"><RowList>{kept.map((person) => {
            const choice = choices.get(person.key)!;
            return <div key={person.key} className="flex items-center gap-3 px-3 py-3">
              <Avatar name={person.name} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{person.name}</span>
                <span className="block truncate text-xs text-gray-500">{[frequencyLabel(choice.value, choice.unit), ...choice.categories].join(" · ")}</span>
              </span>
              <IconButton
                label={t("removeName", { name: person.name })}
                onClick={() => setChoices((old) => new Map(old).set(person.key, null))}
              >
                <X className="h-4 w-4" />
              </IconButton>
            </div>;
          })}</RowList></Card>}
        </main>
      )}
      <div
        className={[
          "fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-gray-50/95 p-4",
          "pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur dark:border-gray-800 dark:bg-[#0b0b0f]/95",
        ].join(" ")}
      >
        <div className="mx-auto max-w-2xl space-y-2">
          {step === "source" && phoneBook && (
            <Button
              size="lg"
              full
              disabled={!selected.size || contacts.isLoading || contacts.isError}
              onClick={startReview}
            >
              {selected.size ? t("continueN", { n: selected.size }) : t("chooseContacts")}
            </Button>
          )}
          {step === "review" && <div className="grid grid-cols-2 gap-2">
            <Button size="lg" full variant="secondary" onClick={() => decide(false)}>{t("ignore")}</Button>
            <Button size="lg" full disabled={current.value < 1} onClick={() => decide(true)}><Check className="h-4 w-4" />{t("add")}</Button>
          </div>}
          {step === "confirm" && <>
            <Button size="lg" full loading={saving} disabled={!kept.length} onClick={() => void importChosen()}>{t("importN", { n: kept.length })}</Button>
            <Button variant="ghost" full onClick={() => { setStep("review"); setIndex(0); }}>{t("reviewSelection")}</Button>
          </>}
        </div>
      </div>
      <BulkChoiceSheet open={bulkOpen} onClose={() => setBulkOpen(false)} count={queue.length - index} current={current} onChoose={chooseBulk} />
    </>
  );
}

function BulkChoiceSheet({
  open,
  onClose,
  count,
  current,
  onChoose,
}: {
  open: boolean;
  onClose(): void;
  count: number;
  current: Choice;
  onChoose(add: boolean): void;
}) {
  const details = [
    t("importRestFreq", { freq: frequencyLabel(current.value, current.unit) }),
    ...(current.categories.length ? [t("importRestCats", { cats: current.categories.join(", ") })] : []),
    ...(current.lastMeeting ? [t("importRestLast", { date: formatDate(parseDay(current.lastMeeting)) })] : []),
  ].join(", ");
  return (
    <Sheet open={open} onClose={onClose} title={t("importRestTitle", { n: count })}>
      <div className="space-y-3">
        <p className="text-sm text-gray-500">{details}.</p>
        <Button full onClick={() => onChoose(true)}><Check className="h-4 w-4" />{t("addAll")}</Button>
        <Button full variant="secondary" onClick={() => onChoose(false)}>{t("ignoreAllFinish")}</Button>
      </div>
    </Sheet>
  );
}
