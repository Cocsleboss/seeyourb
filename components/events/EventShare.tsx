"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link2, RefreshCw, Share2, Unlink } from "lucide-react";
import { Button, ConfirmSheet, InfoBox, Sheet, CopyLinkBox, CopyLinkButton, useToast } from "@/components/ui";
import { api } from "@/lib/data/api";
import { dataKeys, refreshEventData } from "@/lib/data/queries";
import { eventInviteLink } from "@/lib/links";
import { errorMessage } from "@/lib/errors";
import { t } from "@/lib/i18n";

export function EventShareSheet({
  eventId,
  title,
  isOrganizer,
  open,
  onClose,
}: {
  eventId: string;
  title: string;
  isOrganizer: boolean;
  open: boolean;
  onClose(): void;
}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const linkQuery = useQuery({
    queryKey: [...dataKeys.event(eventId), "my-link"],
    queryFn: () => api.myEventLink(eventId),
    enabled: open,
  });
  const update = useMutation({
    mutationFn: ({ renew }: { renew: boolean }) => api.createEventLink(eventId, renew),
    onSuccess: async (token, { renew }) => {
      queryClient.setQueryData([...dataKeys.event(eventId), "my-link"], token);
      await refreshEventData(queryClient);
      if (renew) toast.success(t("linkRenewed"));
    },
  });
  const revoke = useMutation({
    mutationFn: () => api.revokeEventLink(eventId, isOrganizer),
    onSuccess: async () => {
      queryClient.setQueryData([...dataKeys.event(eventId), "my-link"], null);
      await refreshEventData(queryClient);
      toast.success(t("linkDisabled"));
    },
  });
  const token = linkQuery.data;
  const link = token ? eventInviteLink(token) : null;
  const share = async () => {
    if (!link) return;
    const text = t("shareInviteText", { title, link });
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(link);
        toast.success(t("linkCopied"));
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      try {
        await navigator.clipboard.writeText(link);
        toast.success(t("linkCopied"));
      } catch (copyError) {
        toast.error(errorMessage(copyError));
      }
    }
  };
  const handle = async (action: () => Promise<unknown>) => {
    try { await action(); } catch (error) { toast.error(errorMessage(error)); }
  };

  return (
    <>
      <Sheet open={open} onClose={onClose} title={t("inviteWithLink")}>
        {linkQuery.isLoading ? <p className="p-5 text-center text-sm text-gray-500">{t("loading")}</p> : linkQuery.error ? (
          <div className="space-y-3"><p className="text-sm text-red-600">{errorMessage(linkQuery.error)}</p><Button variant="secondary" onClick={() => void linkQuery.refetch()}>{t("retry")}</Button></div>
        ) : (
          <div className="space-y-4">
            <InfoBox tone="amber"><strong className="block">{t("linkAnyoneTitle")}</strong>{t("linkAnyoneBody")}</InfoBox>
            {link ? (
              <>
                <CopyLinkBox link={link} />
                <div className="flex gap-2"><div className="flex-1"><CopyLinkButton link={link} /></div><Button full variant="secondary" onClick={() => void share()}><Share2 className="h-4 w-4" />{t("share")}</Button></div>
                <div className="flex gap-2">
                  <Button full variant="secondary" loading={update.isPending} onClick={() => void handle(() => update.mutateAsync({ renew: true }))}><RefreshCw className="h-4 w-4" />{t("newLink")}</Button>
                  <Button full variant="danger" loading={revoke.isPending} onClick={() => setConfirm(true)}><Unlink className="h-4 w-4" />{t("disableLink")}</Button>
                </div>
                <p className="text-xs text-gray-500">{t("newLinkHelp")}</p>
              </>
            ) : (
              <>
                <p className="text-sm text-gray-600 dark:text-gray-300">{t("inviteWithLinkHelp")}</p>
                <Button full loading={update.isPending} onClick={() => void handle(() => update.mutateAsync({ renew: false }))}><Link2 className="h-4 w-4" />{t("createLink")}</Button>
              </>
            )}
          </div>
        )}
      </Sheet>
      <ConfirmSheet
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => handle(() => revoke.mutateAsync())}
        title={t("disableLinkTitle")}
        message={t(isOrganizer ? "disableLinkMessageOrganizer" : "disableLinkMessage")}
        confirmLabel={t("disableLink")}
        danger
      />
    </>
  );
}
