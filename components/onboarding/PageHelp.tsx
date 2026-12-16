"use client";

import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { useState } from "react";
import { t } from "@/lib/i18n";
import type { MessageKey } from "@/lib/i18n";
import type { MessageParams } from "@/lib/i18n/keys";

export type TipId =
  | "homeSections" | "homeAddFirst" | "homeBirthday" | "homeToConfirm" | "homeDue" | "homeAgenda" | "homeFab" | "homeFeed"
  | "contactsFriend" | "contactsCreate" | "contactsImport" | "contactsUnlinked" | "contactsRequest" | "contactsSort"
  | "contactFollowUp" | "contactActions" | "contactSeeSoon" | "contactFriend" | "contactFormLastSeen" | "contactFormFrequency"
  | "importPick" | "importFrequency" | "formVisibility" | "formWithWhom" | "formDateMode" | "formSlots" | "formGuests" | "formNotes"
  | "eventEdit" | "eventMenu" | "eventRsvp" | "eventDidItHappen" | "eventPollGuest" | "eventPollOrganizer" | "eventChat"
  | "eventPeople" | "eventViaLink" | "eventPhotos" | "eventNotes" | "historyViews" | "historyFilter" | "dayReview"
  | "profileAddFriend" | "settingsShare" | "settingsPublic" | "settingsNotifications" | "settingsReplay" | "publicToggle";

type TipMessageKey = {
  [K in MessageKey]: MessageParams[K] extends undefined ? K : never;
}[MessageKey];

const tipKeys: Record<TipId, TipMessageKey> = {
  homeSections: "tipHomeSections",
  homeAddFirst: "tipHomeAddFirst",
  homeBirthday: "tipHomeBirthday",
  homeToConfirm: "tipHomeToConfirm",
  homeDue: "tipHomeDue",
  homeAgenda: "tipHomeAgenda",
  homeFab: "tipHomeFab",
  homeFeed: "tipHomeFeed",
  contactsFriend: "tipContactsFriend",
  contactsCreate: "tipContactsCreate",
  contactsImport: "tipContactsImport",
  contactsUnlinked: "tipContactsUnlinked",
  contactsRequest: "tipContactsRequest",
  contactsSort: "tipContactsSort",
  contactFollowUp: "tipContactFollowUp",
  contactActions: "tipContactActions",
  contactSeeSoon: "tipContactSeeSoon",
  contactFriend: "tipContactFriend",
  contactFormLastSeen: "tipContactFormLastSeen",
  contactFormFrequency: "tipContactFormFrequency",
  importPick: "tipImportPick",
  importFrequency: "tipImportFrequency",
  formVisibility: "tipFormVisibility",
  formWithWhom: "tipFormWithWhom",
  formDateMode: "tipFormDateMode",
  formSlots: "tipFormSlots",
  formGuests: "tipFormGuests",
  formNotes: "tipFormNotes",
  eventEdit: "tipEventEdit",
  eventMenu: "tipEventMenu",
  eventRsvp: "tipEventRsvp",
  eventDidItHappen: "tipEventDidItHappen",
  eventPollGuest: "tipEventPollGuest",
  eventPollOrganizer: "tipEventPollOrganizer",
  eventChat: "tipEventChat",
  eventPeople: "tipEventPeople",
  eventViaLink: "tipEventViaLink",
  eventPhotos: "tipEventPhotos",
  eventNotes: "tipEventNotes",
  historyViews: "tipHistoryViews",
  historyFilter: "tipHistoryFilter",
  dayReview: "tipDayReview",
  profileAddFriend: "tipProfileAddFriend",
  settingsShare: "tipSettingsShare",
  settingsPublic: "tipSettingsPublic",
  settingsNotifications: "tipSettingsNotifications",
  settingsReplay: "tipSettingsReplay",
  publicToggle: "tipPublicToggle",
};

export function PageHelp({ tips }: { tips: TipId[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        size="sm"
        variant="ghost"
        aria-label={t("helpThisPage")}
        onClick={() => setOpen(true)}
      >
        <CircleHelp className="h-5 w-5" />
      </Button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("helpThisPage")}>
        <div className="space-y-3">
          <p className="text-sm text-gray-500">{t("tipHelp")}</p>
          {tips.length === 0 ? (
            <p className="text-sm text-gray-500">{t("helpNothingHere")}</p>
          ) : tips.map((tip) => (
            <section key={tip} className="rounded-xl bg-gray-50 p-3 dark:bg-gray-800">
              <p className="text-sm leading-relaxed">{t(tipKeys[tip])}</p>
            </section>
          ))}
        </div>
      </Sheet>
    </>
  );
}
