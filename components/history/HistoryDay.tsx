"use client";

import { CalendarX } from "lucide-react";
import { useParams } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorCard } from "@/components/ui/Feedback";
import { Page, TopBar } from "@/components/ui/TopBar";
import { RdvRow } from "@/components/shared/RdvRow";
import { PhotoThumb } from "@/components/history/PhotoThumb";
import { useHistoryDay, useSharedRdvPhotos } from "@/lib/data/queries";
import { parseDay, formatDateLong } from "@/lib/domain/dates";
import type { Rendezvous } from "@/lib/domain/models";
import { t } from "@/lib/i18n";

export function HistoryDay() {
  const params = useParams<{ date: string }>();
  const raw = params.date ?? "";
  const day = parseDay(raw);
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(raw) && !Number.isNaN(day.getTime());
  const history = useHistoryDay(valid ? day : new Date(0));
  const rdvs = history.data ?? [];
  return <>
    <TopBar title={valid ? formatDateLong(day) : t("historyTitle")} back helpTips={["dayReview"]} />
    <Page>
      {!valid ? <EmptyState icon={<CalendarX className="h-8 w-8" />} title={t("dayNoEvents")} /> : history.isError && !history.data ? <ErrorCard error={history.error} onRetry={() => void history.refetch()} /> : history.isLoading ? <Card className="h-32 animate-pulse" /> : rdvs.length === 0 ? <EmptyState icon={<CalendarX className="h-8 w-8" />} title={t("dayNoEvents")} /> : <>
        <p className="mb-3 text-sm text-gray-500">{t("dayMetCount", { n: rdvs.filter((rdv) => rdv.status === "valide").length })}</p>
        <div className="space-y-4">{rdvs.map((rdv, index) => {
          const item = <DayCard key={rdv.id} rdv={rdv} />;
          return item;
        })}</div>
      </>}
    </Page>
  </>;
}

function DayCard({ rdv }: { rdv: Rendezvous }) {
  const sharedPhotos = useSharedRdvPhotos(rdv.event ? rdv.id : "");
  const photos = [...rdv.photos, ...(sharedPhotos.data ?? []).filter((photo) => !rdv.photos.some((owned) => owned.id === photo.id))].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return <Card className="overflow-hidden p-0">
    <RdvRow rdv={rdv} dayLabel={false} />
    {photos.length > 0 && <div className="flex flex-wrap justify-end gap-1.5 px-3 pb-3">{photos.map((photo) => <PhotoThumb key={photo.id} path={photo.thumbPath ?? photo.storagePath} className="h-16 w-16 rounded-lg object-cover" />)}</div>}
  </Card>;
}
