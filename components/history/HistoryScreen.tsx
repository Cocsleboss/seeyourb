"use client";

import { Clock3, Search, SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { useHistory } from "@/lib/data/queries";
import { matchesAny } from "@/lib/domain/text";
import { monthLabel } from "@/lib/domain/dates";
import { groupOrdered } from "@/lib/domain/selectors";
import { PartnerAdSlot } from "@/components/ads/PartnerAds";
import { Card, RowList, SectionTitle } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorCard } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { Page, TopBar } from "@/components/ui/TopBar";
import { RdvRow } from "@/components/shared/RdvRow";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { HistoryCalendar } from "@/components/history/HistoryCalendar";
import { HistoryMap } from "@/components/history/HistoryMap";
import { t } from "@/lib/i18n";

type View = "list" | "month" | "map";
type StatusFilter = "all" | "valide" | "annule";

export function HistoryScreen() {
  const history = useHistory();
  const [view, setView] = useState<View>("list");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const all = history.data ?? [];
  const filtered = useMemo(() => all.filter((rdv) =>
    (filter === "all" || rdv.status === filter) &&
    matchesAny([rdv.title, rdv.location, ...rdv.contacts.map((contact) => contact.name)], query),
  ), [all, filter, query]);
  const months = groupOrdered([...filtered].sort((a, b) => b.appointmentAt.getTime() - a.appointmentAt.getTime()), (rdv) => `${rdv.appointmentAt.getFullYear()}-${rdv.appointmentAt.getMonth()}`);
  const done = all.filter((rdv) => rdv.status === "valide").length;
  const cancelled = all.filter((rdv) => rdv.status === "annule").length;

  return (
    <>
      <TopBar title={t("historyTitle")} helpTips={["historyViews", "historyFilter", "dayReview"]} right={
        <div className="w-[170px]">
          <SegmentedControl options={[
            { value: "list", label: t("historyList") },
            { value: "month", label: t("historyMonth") },
            { value: "map", label: t("historyMap") },
          ]} value={view} onChange={setView} />
        </div>
      } />
      {view === "map" ? <HistoryMap /> : view === "month" ? <Page><HistoryCalendar /></Page> : (
        <Page className="space-y-3">
          {history.isError && !history.data ? <ErrorCard error={history.error} onRetry={() => void history.refetch()} /> : history.isLoading ? <Card className="h-40 animate-pulse" /> : all.length === 0 ? <EmptyState icon={<Clock3 className="h-8 w-8" />} title={t("historyEmptyTitle")} description={t("historyEmptyMessage")} /> : <>
            <SegmentedControl options={[
              { value: "all", label: t("filterAll") },
              { value: "valide", label: t("filterDone") },
              { value: "annule", label: t("filterCancelled") },
            ]} value={filter} onChange={setFilter} />
            <div className="relative"><Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" /><Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("historySearchHint")} className="pl-10" /></div>
            <p className="text-sm text-gray-500">{t("historyCounts", { nMet: done, nCancelled: cancelled })}</p>
            {filtered.length === 0 ? <EmptyState icon={<SearchX className="h-8 w-8" />} title={t("noResults")} /> : months.map(([key, rows], index) => {
              const date = rows[0]?.appointmentAt ?? new Date();
              return <section key={key} className="space-y-2">
                <SectionTitle>{monthLabel(date)}</SectionTitle>
                <Card className="p-0"><RowList>{rows.map((rdv) => <RdvRow key={rdv.id} rdv={rdv} />)}</RowList></Card>
                {index === 0 && <PartnerAdSlot placement="history" />}
              </section>;
            })}
          </>}
        </Page>
      )}
    </>
  );
}

