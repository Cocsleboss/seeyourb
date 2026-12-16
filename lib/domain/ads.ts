import { numberValue, requiredNumber, requiredString, Row, stringValue, trimmedString } from "./common";

export interface AdSettings {
  adsEnabled: boolean;
  partnersEnabled: boolean;
  networksEnabled: boolean;
  feedFirst: number;
  feedEvery: number;
}

export const defaultAdSettings: AdSettings = {
  adsEnabled: true,
  partnersEnabled: true,
  networksEnabled: true,
  feedFirst: 3,
  feedEvery: 6,
};

export function parseAdSettings(row: Row): AdSettings {
  return {
    adsEnabled: typeof row.ads_enabled === "boolean" ? row.ads_enabled : true,
    partnersEnabled: typeof row.partners_enabled === "boolean" ? row.partners_enabled : true,
    networksEnabled: typeof row.networks_enabled === "boolean" ? row.networks_enabled : true,
    feedFirst: numberValue(row.feed_first) === null ? 3 : Math.trunc(numberValue(row.feed_first)!),
    feedEvery: numberValue(row.feed_every) === null ? 6 : Math.trunc(numberValue(row.feed_every)!),
  };
}

export function adSettingsPartners(settings: AdSettings): boolean {
  return settings.adsEnabled && settings.partnersEnabled;
}

export function adSettingsNetworks(settings: AdSettings): boolean {
  return settings.adsEnabled && settings.networksEnabled;
}

export const partnerCategories = ["cafe", "bar", "party", "restaurant", "activity", "culture"] as const;
export type PartnerCategory = (typeof partnerCategories)[number] | "other" | (string & {});
export type DayMoment = "morning" | "midday" | "afternoon" | "evening";

export function dayMomentAt(hour: number): DayMoment {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 14) return "midday";
  if (hour >= 14 && hour < 18) return "afternoon";
  return "evening";
}

const wanted: Record<DayMoment, readonly (readonly string[])[]> = {
  morning: [["cafe", "activity"], ["culture"]],
  midday: [["restaurant", "cafe"], ["activity", "culture"]],
  afternoon: [["activity", "culture", "cafe"]],
  evening: [["bar", "party"], ["restaurant"]],
};

const unfit: Record<DayMoment, readonly string[]> = {
  morning: ["bar", "party"],
  midday: ["bar", "party"],
  afternoon: ["party"],
  evening: [],
};

export interface PartnerAd {
  id: string;
  title: string;
  description: string | null;
  category: PartnerCategory;
  imagePath: string | null;
  placeName: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  lat: number;
  lng: number;
  website: string | null;
  phone: string | null;
  instagram: string | null;
  km: number | null;
}

export function parsePartnerAd(row: Row): PartnerAd {
  return {
    id: requiredString(row, "id"),
    title: requiredString(row, "title"),
    description: trimmedString(row.description),
    category: stringValue(row.category) ?? "other",
    imagePath: trimmedString(row.image_path),
    placeName: trimmedString(row.place_name),
    address: trimmedString(row.address),
    city: trimmedString(row.city),
    country: trimmedString(row.country),
    lat: requiredNumber(row, "lat"),
    lng: requiredNumber(row, "lng"),
    website: trimmedString(row.website),
    phone: trimmedString(row.phone),
    instagram: trimmedString(row.instagram),
    km: numberValue(row.km),
  };
}

export function partnerAdIsDemo(ad: PartnerAd): boolean {
  return ad.id.startsWith("demo-");
}

export function partnerAdWhere(ad: PartnerAd): string {
  return [ad.placeName, ad.city].filter((part): part is string => part !== null).join(" · ");
}

export function partnerAdPlaceLabel(ad: PartnerAd): string {
  const name = ad.placeName ?? ad.title;
  const rest = ad.address ?? ad.city;
  return rest === null || rest.includes(name) ? rest ?? name : `${name}, ${rest}`;
}

export function partnersFor(ads: PartnerAd[], moment: DayMoment | null): PartnerAd[] {
  if (moment === null) return ads;
  const fit = ads.filter((ad) => !unfit[moment].includes(ad.category));
  const prioritized = wanted[moment].flatMap((categories) => fit.filter((ad) => categories.includes(ad.category)));
  return [...prioritized, ...fit.filter((ad) => !wanted[moment].some((categories) => categories.includes(ad.category)))];
}
