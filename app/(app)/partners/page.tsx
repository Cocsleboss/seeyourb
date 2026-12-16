"use client";

import { LocateFixed, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorCard } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { Page, TopBar } from "@/components/ui/TopBar";
import { PartnerDetails } from "@/components/ads/PartnerAds";
import { approximatePosition, searchPlaces } from "@/components/maps";
import { api } from "@/lib/data/api";
import { usePartnerAd, usePartnerAdsSearch, useProfile } from "@/lib/data/queries";
import { partnerAdPlaceLabel, partnerCategories, type PartnerAd } from "@/lib/domain/ads";
import { t } from "@/lib/i18n";
import { useToast } from "@/components/ui/Toast";
import { errorMessage } from "@/lib/errors";

function categoryLabel(category: string): string {
  switch (category) {
    case "cafe": return t("adCatCafe");
    case "bar": return t("adCatBar");
    case "party": return t("adCatParty");
    case "restaurant": return t("adCatRestaurant");
    case "activity": return t("adCatActivity");
    case "culture": return t("adCatCulture");
    default: return t("adCatOther");
  }
}

export default function PartnersPage() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const profile = useProfile();
  const pick = params.get("pick") === "1";
  const startId = params.get("start");
  const initialLat = params.has("lat") ? Number(params.get("lat")) : null;
  const initialLng = params.has("lng") ? Number(params.get("lng")) : null;
  const hasLat = params.has("lat");
  const hasLng = params.has("lng");
  const [position, setPosition] = useState<{ lat: number | null; lng: number | null } | null>(null);
  const lat = position ? position.lat : hasLat ? (initialLat !== null && Number.isFinite(initialLat) ? initialLat : null) : profile.data?.homeLat ?? null;
  const lng = position ? position.lng : hasLng ? (initialLng !== null && Number.isFinite(initialLng) ? initialLng : null) : profile.data?.homeLng ?? null;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [selected, setSelected] = useState<PartnerAd | null>(null);
  const [startDismissed, setStartDismissed] = useState(false);
  const [cities, setCities] = useState<Array<{ label: string; lat: number; lng: number }>>([]);
  const [busy, setBusy] = useState(false);
  const ads = usePartnerAdsSearch(lat, lng, null, category, 100, 0);
  const startingAd = usePartnerAd(startId ?? "", lat ?? undefined, lng ?? undefined);
  const list = ads.data ?? [];
  const selectedAd = selected ?? (startDismissed ? null : startingAd.data ?? null);
  const categories = useMemo(() => [...new Set(list.map((ad) => ad.category).filter((item) => item !== "other" && partnerCategories.includes(item as (typeof partnerCategories)[number])))], [list]);

  useEffect(() => {
    let active = true;
    if (query.trim().length < 2) {
      setCities([]);
      return;
    }
    const timer = window.setTimeout(() => {
      void searchPlaces(query, navigator.language, true).then((places) => {
        if (active) setCities(places.map((place) => ({ label: place.label, lat: place.lat, lng: place.lng })));
      }).catch((error: unknown) => {
        if (active) {
          setCities([]);
          toast.error(errorMessage(error));
        }
      });
    }, 350);
    return () => { active = false; window.clearTimeout(timer); };
  }, [query]);

  const useMyLocation = async () => {
    setBusy(true);
    try {
      const position = await approximatePosition();
      if (!position) {
        toast.error(t("partnersNoLocation"));
        return;
      }
      setPosition({ lat: position.lat, lng: position.lng });
      setQuery("");
      setCategory(null);
      setSelected(null);
      setStartDismissed(true);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const choose = (ad: PartnerAd) => {
    sessionStorage.setItem("seeu.pickedPartner", JSON.stringify({
      location: partnerAdPlaceLabel(ad),
      lat: ad.lat,
      lng: ad.lng,
      link: ad.website,
      partnerAdId: ad.id,
    }));
    window.dispatchEvent(new CustomEvent("seeu:partner-picked", { detail: ad }));
    const returnTo = sessionStorage.getItem("seeu.partnerReturn");
    sessionStorage.removeItem("seeu.partnerReturn");
    if (returnTo) {
      router.replace(returnTo);
      return;
    }
    router.back();
  };

  return (
    <>
      <TopBar title={t("partnersTitle")} back />
      <Page className="space-y-4">
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("partnersCityHint")} className="pl-10 pr-10" />
            {query && <button type="button" aria-label={t("clear")} onClick={() => setQuery("")} className="absolute right-2 top-2 rounded-full p-1 text-gray-500"><X className="h-5 w-5" /></button>}
            {cities.length > 0 && (
              <div className="absolute z-20 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-gray-200 bg-white p-1 shadow-xl dark:border-gray-700 dark:bg-gray-900">
                {cities.map((city) => <button key={`${city.lat}:${city.lng}`} type="button" onClick={() => { setPosition({ lat: city.lat, lng: city.lng }); setQuery(city.label); setCities([]); setSelected(null); setStartDismissed(true); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-800">{city.label}</button>)}
              </div>
            )}
          </div>
          <Button size="sm" variant="secondary" loading={busy} onClick={() => void useMyLocation()}><LocateFixed className="h-4 w-4" />{t("partnersAroundMe")}</Button>
        </div>

        {categories.length > 1 && <div className="flex gap-2 overflow-x-auto pb-1">
          <button type="button" onClick={() => setCategory(null)} className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${category === null ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"}`}>{t("filterAll")}</button>
          {categories.map((item) => <button key={item} type="button" onClick={() => setCategory(category === item ? null : item)} className={`shrink-0 rounded-full px-3 py-1.5 text-sm ${category === item ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200"}`}>{categoryLabel(item)}</button>)}
        </div>}

        {selectedAd ? <div className="space-y-3">
          <Button variant="ghost" size="sm" onClick={() => { setSelected(null); setStartDismissed(true); }}><X className="h-4 w-4" />{t("back")}</Button>
          <PartnerDetails ad={selectedAd} pick={pick} onPick={pick ? choose : undefined} />
        </div> : ads.isError ? <ErrorCard error={ads.error} onRetry={() => void ads.refetch()} /> : ads.isLoading ? <Card className="h-32 animate-pulse" /> : list.length === 0 ? (
          <Card className="text-center">
            <p className="font-semibold text-gray-900 dark:text-gray-100">{lat !== null ? t("partnersNoneIn", { city: query || "" }) : t("partnersNoneHere")}</p>
            <p className="mt-1 text-sm text-gray-500">{t("partnersTryCity")}</p>
          </Card>
        ) : <div className="space-y-3">
          {list.map((ad) => <button key={ad.id} type="button" onClick={() => setSelected(ad)} className="w-full text-left">
            <Card className="flex items-center gap-3">
              {ad.imagePath ? <img src={api.partnerAdImageUrl(ad.imagePath)} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" /> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-xl text-white">✦</span>}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-gray-900 dark:text-gray-100">{ad.title}</span>
                <span className="block truncate text-sm text-gray-500">{[ad.placeName, ad.city].filter(Boolean).join(" · ")}</span>
              </span>
              <span className="text-sm text-brand-700 dark:text-brand-300">{t("adSee")}</span>
            </Card>
          </button>)}
        </div>}
      </Page>
    </>
  );
}
