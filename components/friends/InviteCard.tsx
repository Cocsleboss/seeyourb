"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, MapPin } from "lucide-react";
import { RsvpButtons } from "@/components/rdv/Rsvp";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { usePlannedRdv, useRespondRdvInvite } from "@/lib/data/queries";
import type { IncomingInvite, Rsvp } from "@/lib/domain/models";
import { formatDayTime } from "@/lib/domain/dates";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";
import { useRouter } from "next/navigation";

export function InviteCard({ invite }: { invite: IncomingInvite }) {
  const router = useRouter();
  const toast = useToast();
  const planned = usePlannedRdv();
  const respond = useRespondRdvInvite();
  const [busy, setBusy] = useState(false);
  const copy = planned.data?.find((rdv) => rdv.id === invite.toRdvId);
  const hasSlots = copy?.event?.slotsOpen ?? false;
  const past = invite.rdvStatus === "valide";

  const answer = async (value: Rsvp) => {
    setBusy(true);
    try {
      const rdvId = await respond.mutateAsync({ inviteId: invite.id, answer: value });
      toast.success(t(value === "accepted" ? "rsvpToastAccepted" : value === "declined" ? "rsvpToastDeclined" : "rsvpToastPending"));
      if (value === "accepted" && rdvId) router.push(`/rdv/${rdvId}`);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="space-y-4 p-4">
      <div className="flex items-start gap-3">
        <Avatar name={invite.fromName} userId={invite.fromUser} size={52} />
        <div className="min-w-0 flex-1">
          {invite.toRdvId ? (
            <Link href={`/rdv/${invite.toRdvId}`} className="block font-bold leading-snug hover:text-brand-700">
              {t(past ? "inviteSharesMeetup" : "inviteProposes", { name: invite.fromName })}
            </Link>
          ) : (
            <p className="font-bold leading-snug">{t(past ? "inviteSharesMeetup" : "inviteProposes", { name: invite.fromName })}</p>
          )}
          {invite.title && <p className="mt-1 text-sm">{invite.title}</p>}
          <div className="mt-1 flex items-center gap-1.5 text-sm">
            {hasSlots ? (
              <>
                <CalendarClock className="h-4 w-4 text-amber-700 dark:text-amber-300" />
                <span className="font-semibold text-amber-700 dark:text-amber-300">{t("severalSlotsProposed")}</span>
              </>
            ) : (
              <span className="text-gray-600 dark:text-gray-300">{formatDayTime(invite.appointmentAt)}</span>
            )}
          </div>
          {invite.location && (
            <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
              <MapPin className="h-4 w-4 shrink-0" />
              <span>{invite.location}</span>
            </p>
          )}
        </div>
      </div>
      {hasSlots ? (
        invite.toRdvId ? (
          <Link
            href={`/rdv/${invite.toRdvId}`}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 font-semibold text-white"
          >
            <CalendarClock className="h-4 w-4" />
            {t("giveAvailability")}
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 font-semibold text-white opacity-50"
          >
            <CalendarClock className="h-4 w-4" />
            {t("giveAvailability")}
          </button>
        )
      ) : (
        <RsvpButtons
          value="pending"
          busy={busy}
          onAnswer={(value: Rsvp) => void answer(value)}
        />
      )}
      <p className="text-xs text-gray-500 dark:text-gray-400">
        {t(hasSlots ? "slotsInviteHint" : "inviteTentativeHint")}
      </p>
    </Card>
  );
}
