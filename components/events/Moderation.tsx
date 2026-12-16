"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button, Field, Sheet, Textarea, Toggle, useToast } from "@/components/ui";
import { api } from "@/lib/data/api";
import { useContacts, useInvalidateData } from "@/lib/data/queries";
import { reportReasonLabel, type ReportReason } from "@/lib/domain/common";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";

const reasons: ReportReason[] = ["spam", "harassment", "inappropriate", "fake_profile", "other"];

export function ReportSheet({
  open,
  onClose,
  userId,
  eventId,
  photoId,
  messageId,
}: {
  open: boolean;
  onClose(): void;
  userId?: string;
  eventId?: string;
  photoId?: string;
  messageId?: string;
}) {
  const toast = useToast();
  const router = useRouter();
  const contacts = useContacts();
  const invalidate = useInvalidateData();
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [comment, setComment] = useState("");
  const [block, setBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!reason) return;
    setBusy(true);
    try {
      await api.report(reason, { comment, userId, eventId, photoId, messageId });
      if (block && userId) {
        const contact = contacts.data?.find((item) => item.linkedUserId === userId);
        if (contact) await api.deleteContact(contact);
        await api.blockUser(userId);
      }
      await invalidate();
      toast.success(t("reportSent"));
      setReason(null);
      setComment("");
      setBlock(false);
      onClose();
      if (block && userId) router.replace("/");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet open={open} onClose={busy ? () => {} : onClose} title={t("report")}>
      <div className="space-y-3">
        <p className="text-sm text-gray-600 dark:text-gray-300">{t("reportSub")}</p>
        <fieldset>
          <legend className="mb-1 text-sm font-semibold">{t("reportReason")}</legend>
          {reasons.map((item) => (
            <label key={item} className="flex min-h-10 items-center gap-3 text-sm">
              <input type="radio" name="report-reason" value={item} checked={reason === item} onChange={() => setReason(item)} />
              {reportReasonLabel(item)}
            </label>
          ))}
        </fieldset>
        <Field label={t("reportComment")}>
          <Textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder={t("reportCommentHint")} maxLength={1000} rows={3} />
        </Field>
        {userId && <div className="flex items-center justify-between gap-3"><span className="text-sm">{t("reportAlsoBlock")}</span><Toggle checked={block} onChange={setBlock} /></div>}
        <Button full variant="danger" loading={busy} disabled={!reason} onClick={() => void submit()}><Flag className="h-4 w-4" />{t("sendReport")}</Button>
      </div>
    </Sheet>
  );
}
