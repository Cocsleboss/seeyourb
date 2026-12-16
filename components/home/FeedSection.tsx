"use client";

import { CalendarPlus, Search, UsersRound } from "lucide-react";
import { Fragment, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useFeed, useAdSettings } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { PartnerAdSlot } from "@/components/ads/PartnerAds";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorCard } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { errorMessage } from "@/lib/errors";
import type { FeedEvent } from "@/lib/domain/models";
import { FeedEventCard } from "@/components/events/EventWidgets";
import { t } from "@/lib/i18n";

export function FeedSection({ scope }: { scope: "contacts" | "public" }) {
  const router = useRouter();
  const toast = useToast();
  const settings = useAdSettings();
  const [query, setQuery] = useState("");
  const [mineOnly, setMineOnly] = useState(false);
  const [more, setMore] = useState<FeedEvent[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [end, setEnd] = useState(false);
  const feed = useFeed(scope, query.trim() || undefined);
  const events = useMemo(() => [...(feed.data ?? []), ...more].filter((event) => !event.mutedEvent && !event.mutedOrganizer), [feed.data, more]);
  const visible = mineOnly ? events.filter((event) => event.isMine) : events;

  const loadMore = async () => {
    const last = events.at(-1);
    if (!last) return;
    setLoadingMore(true);
    try {
      const page = await api.listFeed(scope, query.trim() || undefined, last);
      setMore((items) => [...items, ...page]);
      setEnd(page.length < 30);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setLoadingMore(false);
    }
  };
  return (
    <section className="space-y-3">
      <p className="pt-2 text-sm leading-relaxed text-gray-500">{t(scope === "public" ? "exploreIntro" : "friendsFeedIntro")}</p>
      {scope === "public" && <div className="relative"><Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" /><Input value={query} onChange={(event) => { setQuery(event.target.value); setMore([]); setEnd(false); }} placeholder={t("exploreSearchHint")} className="pl-10" /></div>}
      {feed.isError && !feed.data ? <ErrorCard error={feed.error} onRetry={() => void feed.refetch()} /> : feed.isLoading ? <Card className="h-36 animate-pulse" /> : events.length === 0 ? (
        <Card><EmptyState icon={<UsersRound className="h-8 w-8" />} title={query ? t("noResults") : t(scope === "public" ? "exploreEmptyTitle" : "friendsFeedEmptyTitle")} description={query ? t("tryAnotherSearch") : t(scope === "public" ? "exploreEmptyMessage" : "friendsFeedEmptyMessage")} action={<Button onClick={() => router.push("/rdv/new?vis=contacts")}><CalendarPlus className="h-4 w-4" />{t("createFriendsEvent")}</Button>} /></Card>
      ) : <>
        {events.some((event) => event.isMine) && <div className="flex gap-2"><button type="button" onClick={() => setMineOnly(false)} className={`rounded-full px-3 py-1.5 text-sm ${!mineOnly ? "bg-brand-600 text-white" : "bg-gray-100 dark:bg-gray-800"}`}>{t("filterAll")}</button><button type="button" onClick={() => setMineOnly(true)} className={`rounded-full px-3 py-1.5 text-sm ${mineOnly ? "bg-brand-600 text-white" : "bg-gray-100 dark:bg-gray-800"}`}>{t("filterMine")}</button></div>}
        {visible.map((event, index) => <Fragment key={event.id}>
          <FeedEventCard event={event} />
          {settings.data?.adsEnabled && index > 0 && (index + 1 === (settings.data?.feedFirst ?? 3) || ((index + 1 - (settings.data?.feedFirst ?? 3)) % (settings.data?.feedEvery ?? 6) === 0)) && (
            <PartnerAdSlot placement={scope === "public" ? "exploreFeed" : "friendsFeed"} slot={index} />
          )}
        </Fragment>)}
        {!end && (feed.data?.length ?? 0) >= 30 && <Button full variant="secondary" loading={loadingMore} onClick={() => void loadMore()}>{t("loadMore")}</Button>}
      </>}
    </section>
  );
}
