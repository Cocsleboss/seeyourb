"use client";

import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import { Button, ConfirmSheet, useToast } from "@/components/ui";
import { useSetRdvStatus as useSetStatus } from "@/lib/data/queries";
import { rdvIsOrganizer, type Rendezvous, type RdvStatus } from "@/lib/domain/models";
import { formatDayTime } from "@/lib/domain/dates";
import { t } from "@/lib/i18n";
import { errorMessage } from "@/lib/errors";

export function RdvStatusActions({ rdv, onDone }: { rdv: Rendezvous; onDone?: () => void }) {
  const update = useSetStatus();
  const toast = useToast();
  const [confirm, setConfirm] = useState(false);
  const [target, setTarget] = useState<RdvStatus>("valide");
  if (!rdvIsOrganizer(rdv)) return null;

  const setStatus = async (status: RdvStatus) => {
    try {
      await update.mutateAsync({ id: rdv.id, status });
      toast.success(
        status === "valide"
          ? rdv.contacts.length ? t("statusToastDoneReset") : t("statusToastDone")
          : status === "annule" ? t("statusToastCancelled") : t("statusToastPlanned"),
      );
      onDone?.();
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  if (rdv.status !== "planifie") {
    return (
      <Button variant="ghost" loading={update.isPending} onClick={() => void setStatus("planifie")}>
        <RotateCcw className="h-4 w-4" />{t("statusSetPlanned")}
      </Button>
    );
  }
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button className="flex-1" variant="success" loading={update.isPending} onClick={() => {
          setTarget("valide");
          setConfirm(rdv.appointmentAt.getTime() > Date.now());
          if (rdv.appointmentAt.getTime() <= Date.now()) void setStatus("valide");
        }}>
          <Check className="h-4 w-4" />{t("statusSetDone")}
        </Button>
        <Button variant="outline" aria-label={t("statusSetCancelled")} loading={update.isPending} onClick={() => void setStatus("annule")}>
          <X className="h-4 w-4" /><span className="hidden min-[360px]:inline">{t("statusSetCancelled")}</span>
        </Button>
      </div>
      <ConfirmSheet
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => setStatus(target)}
        title={t("statusFutureTitle")}
        message={t("statusFutureMessage", { when: formatDayTime(rdv.appointmentAt) })}
        confirmLabel={t("statusFutureConfirm")}
      />
    </>
  );
}
