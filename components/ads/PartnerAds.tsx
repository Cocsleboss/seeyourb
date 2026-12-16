"use client";

import { ChevronRight, ExternalLink, MapPin, Navigation, Phone } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { useAdSettings, usePartnerAdsNear, useProfile } from "@/lib/data/queries";
import { api } from "@/lib/data/api";
import { adSettingsPartners, defaultAdSettings, partnersFor, dayMomentAt, partnerAdPlaceLabel, type PartnerAd } from "@/lib/domain/ads";
import { t } from "@/lib/i18n";
import { PlaceMap } from "@/components/maps";
import { openPartnerPicker, type RdvPrefill } from "@/components/rdv/prefill";

export type AdPlacement = "homeAgenda" | "friendsFeed" | "exploreFeed" | "history" | "publicEvent" | "rdvDetail" | "rdvForm";

const serverPlacement: Record<AdPlacement, string> = {
  homeAgenda: "agenda",
  friendsFeed: "feed",
  exploreFeed: "feed",
  history: "history",
  publicEvent: "public_event",
  rdvDetail: "public_event",
  rdvForm: "rdv_form",
};

const impressions = new Set<string>();

function usePartnerAds(placement: AdPlacement, lat?: number | null, lng?: number | null) {
  const profile = useProfile();
  const settings = useAdSettings();
  const userLat = lat ?? profile.data?.homeLat ?? null;
  const userLng = lng ?? profile.data?.homeLng ?? null;
  const ads = usePartnerAdsNear(userLat, userLng, serverPlacement[placement], 30);
  return { settings, ads, userLat, userLng };
}

function useTrack(ad: PartnerAd | undefined, placement: string) {
  useEffect(() => {
    if (!ad || ad.id.startsWith("demo-")) return;
    const key = `${placement}:${ad.id}`;
    if (impressions.has(key)) return;
    impressions.add(key);
    void api.trackAd(ad.id, "impression").catch(() => undefined);
  }, [ad, placement]);
}

function imageUrl(ad: PartnerAd): string | null {
  return ad.imagePath ? api.partnerAdImageUrl(ad.imagePath) : null;
}

function HouseTile({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  return (
    <Card className={`border-brand-200 bg-brand-50 dark:border-brand-900 dark:bg-brand-950/30 ${compact ? "p-3" : ""}`}>
      <div className="flex items-center gap-3">
        <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white">♥</div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-gray-900 dark:text-gray-100">{t("houseAdTitle")}</p>
          <p className="line-clamp-2 text-sm text-gray-600 dark:text-gray-300">{t(compact ? "houseAdShort" : "houseAdBody")}</p>
        </div>
        <button type="button" className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-brand-700 shadow-sm dark:bg-gray-900 dark:text-brand-300" onClick={() => router.push("/partners")}>
          {t("adCta")}
        </button>
      </div>
    </Card>
  );
}

function PartnerTile({ ad, placement, slot = 0 }: { ad: PartnerAd; placement: string; slot?: number }) {
  const router = useRouter();
  useTrack(ad, `${placement}:${slot}`);
  const image = imageUrl(ad);
  const open = async () => {
    if (!ad.id.startsWith("demo-")) {
      await api.trackAd(ad.id, "click").catch(() => undefined);
    }
    router.push(`/partners?start=${encodeURIComponent(ad.id)}`);
  };
  return (
    <button type="button" onClick={() => void open()} className="w-full text-left">
      <Card className="space-y-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{t("sponsored")}</span>
        <span className="flex gap-3">
          {image ? <img src={image} alt="" className="h-[72px] w-[72px] rounded-xl object-cover" /> : <span className="grid h-[72px] w-[72px] shrink-0 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-2xl text-white">✦</span>}
          <span className="min-w-0 flex-1">
            <span className="block truncate font-semibold text-gray-900 dark:text-gray-100">{ad.title}</span>
            {ad.description && <span className="line-clamp-2 text-sm text-gray-600 dark:text-gray-300">{ad.description}</span>}
          </span>
        </span>
        <span className="flex items-center justify-between gap-2 text-sm text-gray-500">
          <span className="truncate">{[ad.placeName, ad.city].filter(Boolean).join(" · ") || ad.category}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-brand-700 dark:text-brand-300">{t("adSee")}<ChevronRight className="h-4 w-4" /></span>
        </span>
      </Card>
    </button>
  );
}

export function PartnerAdSlot({ placement, slot = 0, lat, lng }: { placement: AdPlacement; slot?: number; lat?: number | null; lng?: number | null }) {
  const { settings, ads } = usePartnerAds(placement, lat, lng);
  if (settings.isLoading || ads.isLoading) return null;
  const configured = settings.data ?? defaultAdSettings;
  if (!configured.adsEnabled) return null;
  const list = ads.data ?? [];
  const ad = adSettingsPartners(configured) && list.length ? list[slot % list.length] : undefined;
  return ad ? <PartnerTile ad={ad} placement={placement} slot={slot} /> : <HouseTile />;
}

export function FormAdBanner({ lat, lng, at, onPick }: { lat: number | null; lng: number | null; at: Date | null; onPick(value: RdvPrefill): void }) {
  const router = useRouter();
  const { settings, ads, userLat, userLng } = usePartnerAds("rdvForm", lat, lng);
  const candidates = useMemo(() => {
    const moment = at ? dayMomentAt(at.getHours()) : null;
    return partnersFor(ads.data ?? [], moment);
  }, [ads.data, at]);
  const ad = candidates[0];
  useEffect(() => {
    const onPicked = (event: Event) => {
      const partner: unknown = event instanceof CustomEvent ? event.detail : undefined;
      if (isPartnerAd(partner)) {
        sessionStorage.removeItem("seeu.pickedPartner");
        onPick(toRdvPrefill(partner));
      }
    };
    window.addEventListener("seeu:partner-picked", onPicked);
    const stored = sessionStorage.getItem("seeu.pickedPartner");
    if (stored) {
      sessionStorage.removeItem("seeu.pickedPartner");
      try {
        const partner: unknown = JSON.parse(stored);
        if (isRdvPrefill(partner)) onPick(partner);
      } catch {
        sessionStorage.removeItem("seeu.pickedPartner");
      }
    }
    return () => window.removeEventListener("seeu:partner-picked", onPicked);
  }, [onPick]);
  if (settings.isLoading || ads.isLoading || !(settings.data ?? defaultAdSettings).adsEnabled) return null;
  if (!ad || !adSettingsPartners(settings.data ?? defaultAdSettings)) return <HouseTile compact />;
  const image = imageUrl(ad);
  return (
    <button
      type="button"
      onClick={() => {
        openPartnerPicker(router, undefined, userLat, userLng);
      }}
      className="flex w-full items-center gap-3 rounded-xl border border-gray-200 bg-white p-3 text-left shadow-sm dark:border-gray-800 dark:bg-gray-900"
    >
      {image ? <img src={image} alt="" className="h-14 w-14 rounded-lg object-cover" /> : <span className="grid h-14 w-14 place-items-center rounded-lg bg-brand-600 text-xl text-white">✦</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold text-gray-900 dark:text-gray-100">{partnerAdPlaceLabel(ad)}</span>
        <span className="block truncate text-xs text-gray-500">{[ad.city, t("sponsored")].filter(Boolean).join(" · ")}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-gray-500" />
    </button>
  );
}

function toRdvPrefill(ad: PartnerAd): RdvPrefill {
  return {
    location: partnerAdPlaceLabel(ad),
    lat: ad.lat,
    lng: ad.lng,
    link: ad.website,
    partnerAdId: ad.id,
  };
}

function isRdvPrefill(value: unknown): value is RdvPrefill {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return typeof record.location === "string"
    && typeof record.lat === "number"
    && typeof record.lng === "number"
    && (typeof record.link === "string" || record.link === null)
    && typeof record.partnerAdId === "string";
}

function isPartnerAd(value: unknown): value is PartnerAd {
  if (typeof value !== "object" || value === null) return false;
  return "id" in value && typeof value.id === "string"
    && "title" in value && typeof value.title === "string"
    && "description" in value && (typeof value.description === "string" || value.description === null)
    && "category" in value && typeof value.category === "string"
    && "imagePath" in value && (typeof value.imagePath === "string" || value.imagePath === null)
    && "placeName" in value && (typeof value.placeName === "string" || value.placeName === null)
    && "address" in value && (typeof value.address === "string" || value.address === null)
    && "city" in value && (typeof value.city === "string" || value.city === null)
    && "country" in value && (typeof value.country === "string" || value.country === null)
    && "lat" in value && typeof value.lat === "number"
    && "lng" in value && typeof value.lng === "number"
    && "website" in value && (typeof value.website === "string" || value.website === null)
    && "phone" in value && (typeof value.phone === "string" || value.phone === null)
    && "instagram" in value && (typeof value.instagram === "string" || value.instagram === null)
    && "km" in value && (typeof value.km === "number" || value.km === null);
}

export function PartnerDetails({ ad, pick = false, onPick }: { ad: PartnerAd; pick?: boolean; onPick?: (ad: PartnerAd) => void }) {
  const router = useRouter();
  const image = imageUrl(ad);
  const track = (kind: string) => {
    if (!ad.id.startsWith("demo-")) void api.trackAd(ad.id, kind).catch(() => undefined);
  };
  const createRdv = () => {
    if (pick && onPick) {
      onPick(ad);
      return;
    }
    track("click");
    const query = new URLSearchParams({
      place: partnerAdPlaceLabel(ad),
      lat: String(ad.lat),
      lng: String(ad.lng),
      link: ad.website ?? "",
    });
    router.push(`/rdv/new?${query.toString()}`);
  };
  return (
    <Card className="space-y-3">
      {image && <img src={image} alt="" className="aspect-video w-full rounded-xl object-cover" />}
      <span className="text-xs font-semibold text-brand-700 dark:text-brand-300">{t("sponsored")}</span>
      <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">{ad.title}</h2>
      {ad.description && <p className="text-sm text-gray-600 dark:text-gray-300">{ad.description}</p>}
      <p className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300"><MapPin className="h-4 w-4" />{partnerAdPlaceLabel(ad)}</p>
      <PlaceMap lat={ad.lat} lng={ad.lng} label={partnerAdPlaceLabel(ad)} height={150} />
      {ad.lat !== 0 && ad.lng !== 0 && <a onClick={() => track("directions")} className="inline-flex items-center gap-2 text-sm text-brand-700 dark:text-brand-300" href={`https://www.openstreetmap.org/?mlat=${ad.lat}&mlon=${ad.lng}#map=16/${ad.lat}/${ad.lng}`} target="_blank" rel="noopener noreferrer"><Navigation className="h-4 w-4" />{t("partnerDirections")}</a>}
      {ad.phone && <a className="flex items-center gap-2 text-sm text-brand-700 dark:text-brand-300" href={`tel:${ad.phone}`}><Phone className="h-4 w-4" />{t("partnerCall")} · {ad.phone}</a>}
      {ad.website && <a onClick={() => track("website")} className="flex items-center gap-2 text-sm text-brand-700 dark:text-brand-300" href={/^https?:\/\//i.test(ad.website) ? ad.website : `https://${ad.website}`} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" />{t("partnerWebsite")}</a>}
      {ad.instagram && <a className="text-sm text-brand-700 dark:text-brand-300" href={`https://www.instagram.com/${encodeURIComponent(ad.instagram.replace(/^@/, ""))}`} target="_blank" rel="noopener noreferrer">Instagram</a>}
      <button type="button" onClick={createRdv} className="w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white">{t(pick ? "partnerPickPlace" : "partnerCreateRdv")}</button>
    </Card>
  );
}
