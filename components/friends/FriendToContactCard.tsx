"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Link2, Search, SquarePen } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DateField } from "@/components/ui/Forms";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Field";
import { ContactKindLine } from "@/components/shared/ContactRow";
import { useToast } from "@/components/ui/Toast";
import { storeContactPrefill } from "@/components/contacts/prefill";
import { useLinkFriendToContact, useContacts, useCreateContact } from "@/lib/data/queries";
import { errorMessage } from "@/lib/errors";
import { dayIso, today } from "@/lib/domain/dates";
import { categorySuggestions } from "@/lib/domain/people";
import type { Contact, FrequencyUnit, Friend } from "@/lib/domain/models";
import { compareNames, matchesQuery, normalizeText } from "@/lib/domain/text";
import { t } from "@/lib/i18n";

const presets: { value: number; unit: FrequencyUnit }[] = [
  { value: 1, unit: "never" }, { value: 1, unit: "weeks" }, { value: 2, unit: "weeks" },
  { value: 1, unit: "months" }, { value: 3, unit: "months" },
];

export function FriendToContactCard({ friend }: { friend: Friend }) {
  const contacts = useContacts();
  const link = useLinkFriendToContact();
  const create = useCreateContact();
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState<"link" | "create" | null>(null);
  const [query, setQuery] = useState("");
  const [preset, setPreset] = useState(presets[0]);
  const [category, setCategory] = useState<string | null>(null);
  const [birthday, setBirthday] = useState("");
  const linked = contacts.data ?? [];
  const unlinked = linked.filter((contact) => contact.linkedUserId === null);
  const suggested = useMemo(() => unlinked.filter((contact) => {
    const friendName = normalizeText(friend.displayName.split(/\s+/)[0] ?? "");
    return friendName.length > 0 && normalizeText(contact.name.split(/\s+/)[0] ?? "") === friendName;
  }).sort((a, b) => compareNames(a.name, b.name)), [friend.displayName, unlinked]);
  const selectedTab = tab ?? (suggested.length ? "link" : "create");
  const shown = query.trim()
    ? unlinked.filter((contact) => matchesQuery(contact.name, query)).sort((a, b) => compareNames(a.name, b.name)).slice(0, 4)
    : suggested.slice(0, 3);

  const linkContact = async (contact: Contact) => {
    try {
      await link.mutateAsync({ friendUserId: friend.userId, contactId: contact.id });
      toast.success(t("linkedContactToFriend", { contact: contact.name, friend: friend.displayName }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const createContact = async () => {
    try {
      await create.mutateAsync({
        name: friend.displayName,
        linkedUserId: friend.userId,
        ...(category ? { categories: [category] } : {}),
        frequencyValue: preset.value,
        frequencyUnit: preset.unit,
        birthday: birthday || null,
      });
      toast.success(t("friendNowContact", { name: friend.displayName }));
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };
  const openForm = () => {
    storeContactPrefill({
      name: friend.displayName,
      linkedUserId: friend.userId,
      linkedUsername: friend.username ?? undefined,
      frequencyValue: preset.value,
      frequencyUnit: preset.unit,
      categories: category ? [category] : [],
      birthday: birthday || undefined,
    });
    router.push("/contacts/new");
  };

  return (
    <Card className="space-y-3 p-3">
      <div className="flex items-center gap-2">
        <Avatar name={friend.displayName} userId={friend.userId} size={42} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold">{friend.displayName}</span>
          <span className="block truncate text-xs text-gray-500">{friend.username ? `@${friend.username}` : ""}</span>
        </span>
        <div className="flex rounded-xl bg-gray-100 p-1 dark:bg-gray-800">
          {(["link", "create"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={selectedTab === value}
              onClick={() => setTab(value)}
              className={[
                "rounded-lg px-2.5 py-1.5 text-xs font-semibold",
                selectedTab === value
                  ? "bg-white text-brand-700 shadow-sm dark:bg-gray-700 dark:text-brand-200"
                  : "text-gray-500",
              ].join(" ")}
            >
              {t(value === "link" ? "tabLink" : "tabCreate")}
            </button>
          ))}
        </div>
      </div>
      {selectedTab === "link" ? (
        <div className="space-y-2">
          {unlinked.length === 0 ? <p className="text-sm text-gray-500">{t("noContactToLink")}</p> : (
            <>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={t("searchContactToLink")}
                  className="pl-9"
                />
              </div>
              {!query && suggested.length > 0 && <p className="text-xs font-semibold text-gray-500">{t("suggested")}</p>}
              {shown.map((contact) => (
                <div key={contact.id} className="flex items-center gap-2">
                  <Avatar name={contact.name} path={contact.photoPath} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{contact.name}</span>
                    <ContactKindLine linkedUserId={null} categories={contact.categories} />
                  </span>
                  <Button
                    size="sm"
                    loading={link.isPending}
                    disabled={link.isPending}
                    onClick={() => void linkContact(contact)}
                  >
                    <Link2 className="h-4 w-4" />{t("link")}
                  </Button>
                </div>
              ))}
              {!shown.length && <p className="text-sm text-gray-500">{query ? t("noMatchingContact") : t("noSuggestionSearch")}</p>}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <p className="mb-1.5 text-xs font-semibold text-gray-500">{t("quickHowOften")}</p>
            <div className="flex flex-wrap gap-1.5">
              {presets.map((item) => {
                const title = item.unit === "never" ? t("freqNever") : item.unit === "weeks" ? t("nWeeks", { n: item.value }) : t("nMonths", { n: item.value });
                return (
                  <Chip
                    key={`${item.value}-${item.unit}`}
                    active={item.value === preset.value && item.unit === preset.unit}
                    onClick={() => setPreset(item)}
                    className="px-2.5 text-xs"
                  >
                    {title}
                  </Chip>
                );
              })}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-gray-500">{t("quickCategory")}</p>
            <div className="flex flex-wrap gap-1.5">
              {categorySuggestions().map((item) => (
                <Chip
                  key={item}
                  active={category === item}
                  onClick={() => setCategory(category === item ? null : item)}
                  className="px-2.5 text-xs"
                >
                  {item}
                </Chip>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-gray-500">{t("quickBirthday")}</p>
            <DateField
              value={birthday}
              max={dayIso(today())}
              clearable
              placeholder={t("optionalShort")}
              onChange={setBirthday}
            />
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" full onClick={openForm}><SquarePen className="h-4 w-4" />{t("fullForm")}</Button>
            <Button size="sm" full loading={create.isPending} onClick={() => void createContact()}>
              <Check className="h-4 w-4" />{t("createContactShort")}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
