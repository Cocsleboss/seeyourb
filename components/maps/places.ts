export interface PlaceResult {
  name: string;
  address: string | null;
  lat: number;
  lng: number;
  kind: string | null;
  city: string | null;
  country: string | null;
  label: string;
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const radians = (value: number) => value * Math.PI / 180;
  const latDelta = radians(b.lat - a.lat);
  const lngDelta = radians(b.lng - a.lng);
  const h = Math.sin(latDelta / 2) ** 2 + Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(lngDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function roundPosition(lat: number, lng: number): { lat: number; lng: number } {
  return { lat: Math.round(lat * 100) / 100, lng: Math.round(lng * 100) / 100 };
}

export function approximatePosition(): Promise<{ lat: number; lng: number } | null> {
  if (!("geolocation" in navigator)) return Promise.resolve(null);
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve(roundPosition(coords.latitude, coords.longitude)),
      () => resolve(null),
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 5000 },
    );
  });
}

export async function searchPlaces(
  query: string,
  language: string,
  citiesOnly = false,
  signal?: AbortSignal,
  near?: { lat: number; lng: number } | null,
): Promise<PlaceResult[]> {
  const cleaned = query.trim();
  if (cleaned.length < (citiesOnly ? 2 : 3)) return [];
  const params = new URLSearchParams({
    q: cleaned,
    limit: "7",
    lang: ["fr", "en", "de"].includes(language) ? language : "default",
  });
  if (citiesOnly) params.set("layer", "city");
  if (near) {
    params.set("lat", String(near.lat));
    params.set("lon", String(near.lng));
    params.set("zoom", "12");
    params.set("location_bias_scale", "0.1");
  }
  const response = await fetch(`https://photon.komoot.io/api/?${params}`, {
    signal,
    headers: { Accept: "application/json" },
  });
  if (!response.ok) throw new Error(`Place search failed (${response.status})`);
  const data: unknown = await response.json();
  if (typeof data !== "object" || data === null || !("features" in data) || !Array.isArray(data.features)) return [];
  const features: unknown[] = data.features;
  const places = features.flatMap((item: unknown): PlaceResult[] => {
    if (typeof item !== "object" || item === null || !("geometry" in item) || !("properties" in item)) return [];
    const geometry = item.geometry;
    const properties = item.properties;
    if (typeof geometry !== "object" || geometry === null || !("coordinates" in geometry) || !Array.isArray(geometry.coordinates)) return [];
    if (typeof properties !== "object" || properties === null) return [];
    const [lng, lat] = geometry.coordinates;
    if (typeof lat !== "number" || typeof lng !== "number") return [];
    const fields = properties as Record<string, unknown>;
    const street = [fields.street, fields.housenumber].filter((part): part is string => typeof part === "string" && part.length > 0).join(" ");
    const city = [fields.postcode, fields.city ?? fields.town ?? fields.village].filter((part): part is string => typeof part === "string" && part.length > 0).join(" ");
    const name = typeof fields.name === "string" ? fields.name : street || city;
    if (!name) return [];
    const address = [street !== name ? street : "", city !== name ? city : "", typeof fields.country === "string" ? fields.country : ""].filter(Boolean).join(", ");
    return [{
      name,
      address: address || null,
      lat,
      lng,
      kind: typeof fields.osm_value === "string" ? fields.osm_value : null,
      city: typeof (fields.city ?? fields.town ?? fields.village) === "string" ? String(fields.city ?? fields.town ?? fields.village) : null,
      country: typeof fields.country === "string" ? fields.country : null,
      label: address ? `${name}, ${address}` : name,
    }];
  });
  return near ? places.sort((a, b) => distanceKm(near, a) - distanceKm(near, b)) : places;
}

export function openInMaps(lat: number, lng: number, label: string): void {
  const encoded = encodeURIComponent(label);
  const url = /iPad|iPhone|iPod/.test(navigator.userAgent)
    ? `https://maps.apple.com/?ll=${lat},${lng}&q=${encoded}`
    : `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  window.open(url, "_blank", "noopener,noreferrer");
}
