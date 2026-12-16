"use client";

import { HeartHandshake } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { DueBadge } from "@/components/shared/DueBadge";
import type { Contact, Friend } from "@/lib/domain/models";
import { formatDateShort, frequencyLabel, parseDay } from "@/lib/domain/dates";
import { t } from "@/lib/i18n";

export function ContactRow({
  contact,
  friend,
  trailing,
  showBadge = true,
  onClick,
}: {
  contact: Contact;
  friend?: Friend | null;
  trailing?: ReactNode;
  showBadge?: boolean;
  onClick?: () => void;
}) {
  const content = (
    <>
      <span className="relative shrink-0">
        <Avatar name={contact.name} path={contact.photoPath} size={46} userId={contact.linkedUserId} />
        {contact.linkedUserId && (
          <span title={t("seeuFriend")} className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-brand-600 text-white dark:border-gray-900">
            <HeartHandshake aria-hidden className="h-3 w-3" />
          </span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-semibold">{contact.name}</span>
        <span className="mt-0.5 block truncate text-[13px] text-gray-500 dark:text-gray-400">
          {friend?.username ? `@${friend.username} · ` : ""}
          {contact.lastMeetingDate ? t("seenOn", { date: formatDateShort(parseDay(contact.lastMeetingDate)) }) : t("notSeenYet")}
          {" · "}{frequencyLabel(contact.frequencyValue, contact.frequencyUnit)}
        </span>
        {contact.categories.length > 0 && (
          <span className="mt-1 flex flex-wrap gap-1">
          {contact.categories.slice(0, 3).map((category) => <span key={category} className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600 dark:bg-gray-800 dark:text-gray-300">{category}</span>)}
          </span>
        )}
      </span>
      {trailing ?? (showBadge ? contact.seeSoon ? <span className="rounded-full bg-violet-100 px-2.5 py-1 text-xs font-semibold text-violet-800 dark:bg-violet-900/40 dark:text-violet-200">{t("soonPill")}</span> : <DueBadge contact={contact} short /> : null)}
    </>
  );
  const className = "flex min-h-[72px] items-center gap-3 px-4 py-3 transition active:bg-gray-100 dark:active:bg-gray-800";
  return onClick ? (
    <button type="button" onClick={onClick} className={`${className} w-full text-left`}>
      {content}
    </button>
  ) : (
    <Link href={`/contacts/${contact.id}`} className={className}>
      {content}
    </Link>
  );
}

export function ContactKindLine({ linkedUserId, username, categories = [] }: { linkedUserId: string | null; username?: string | null; categories?: string[] }) {
  return (
    <div className="flex min-w-0 items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400">
      {linkedUserId ? <HeartHandshake className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-300" /> : null}
      <span className="truncate">{linkedUserId ? [t("seeuFriendShort"), username ? `@${username}` : null].filter(Boolean).join(" ") : t("notOnSeeu")}</span>
      {categories.length > 0 && <span className="truncate">· {categories.join(" · ")}</span>}
    </div>
  );
}
