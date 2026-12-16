"use client";

import { BookUser, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { useContacts, usePlannedRdv } from "@/lib/data/queries";
import { t } from "@/lib/i18n";

const seenKey = "seeu.welcome.seen";

/** First visit, as in the app: intro pages, or one word about SeeU after an invitation; nothing for someone who already has contacts. */
export function HomeOnboarding() {
  const router = useRouter();
  const contacts = useContacts();
  const planned = usePlannedRdv();
  const [invited, setInvited] = useState(false);

  useEffect(() => {
    if (!contacts.data || !planned.data || localStorage.getItem(seenKey) === "1") return;
    if (contacts.data.length === 0 && !planned.data.some((rdv) => rdv.rsvp !== null)) {
      router.replace("/welcome");
      return;
    }
    localStorage.setItem(seenKey, "1");
    if (contacts.data.length === 0) setInvited(true);
  }, [contacts.data, planned.data, router]);

  const leave = (path: string) => {
    setInvited(false);
    router.push(path);
  };
  return (
    <Sheet open={invited} onClose={() => setInvited(false)} title={t("tutoInvitedTitle")}>
      <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">{t("tutoInvitedBody")}</p>
      <div className="mt-4 space-y-2">
        <Button full onClick={() => leave("/contacts/import")}><BookUser className="h-5 w-5" />{t("welcomeImport")}</Button>
        <Button full variant="secondary" onClick={() => leave("/contacts/new")}><UserPlus className="h-5 w-5" />{t("welcomeAddByHand")}</Button>
        <Button full variant="ghost" onClick={() => setInvited(false)}>{t("tutoLater")}</Button>
      </div>
    </Sheet>
  );
}
