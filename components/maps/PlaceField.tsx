"use client";

import { MapPin, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Field, Input } from "@/components/ui";
import { PlaceMap } from "@/components/maps/PlaceMap";
import { approximatePosition, distanceKm, searchPlaces, type PlaceResult } from "@/components/maps/places";
import { errorMessage } from "@/lib/errors";
import { currentLanguage, t } from "@/lib/i18n";

export function PlaceField({
  value,
  onChange,
  lat,
  lng,
  onPlace,
  onApproximatePosition,
  citiesOnly = false,
  hint,
}: {
  value: string;
  onChange: (value: string) => void;
  lat: number | null;
  lng: number | null;
  onPlace: (place: PlaceResult | null) => void;
  onApproximatePosition?: (position: { lat: number; lng: number }) => void;
  citiesOnly?: boolean;
  hint?: string;
}) {
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Only what the user types is searched, not the saved value or a picked place.
  const [query, setQuery] = useState("");
  useEffect(() => {
    if (query.trim().length < (citiesOnly ? 2 : 3)) {
      setResults([]);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      void searchPlaces(query, currentLanguage(), citiesOnly, controller.signal, position)
        .then(setResults)
        .catch((reason: unknown) => {
          if (!controller.signal.aborted) {
            setError(errorMessage(reason));
            setResults([]);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 400);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, citiesOnly, position]);

  const clear = () => {
    onChange("");
    onPlace(null);
    setQuery("");
  };
  const pick = (place: PlaceResult) => {
    onChange(place.label);
    onPlace(place);
    setQuery("");
  };
  const picked = lat !== null && lng !== null;
  return (
    <div className="space-y-2">
      <Field>
        <div className="relative">
          {picked ? <MapPin className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-brand-600" /> : <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />}
          <Input
            value={value}
            onChange={(event) => { onChange(event.target.value); setQuery(event.target.value); if (picked) onPlace(null); }}
            onFocus={() => {
              if (!position) {
                void approximatePosition().then((approximate) => {
                  setPosition(approximate);
                  if (approximate) onApproximatePosition?.(approximate);
                });
              }
            }}
            placeholder={hint ?? t("placeSearchHint")}
            className="pl-11 pr-11"
          />
          {value && <button type="button" aria-label={t("clear")} onClick={clear} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-gray-500"><X className="h-4 w-4" /></button>}
        </div>
      </Field>
      {loading && <p className="text-sm text-gray-500">{t("loading")}</p>}
      {error && <p role="status" className="text-sm text-gray-500">{error}</p>}
      {results.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          {results.map((place) => {
            const km = position ? distanceKm(position, place) : null;
            return (
              <button key={`${place.lat}:${place.lng}`} type="button" onClick={() => pick(place)} className="flex min-h-14 w-full items-center gap-3 border-b border-gray-100 px-3 text-left last:border-0 hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800">
                <MapPin className="h-5 w-5 shrink-0 text-brand-600 dark:text-brand-300" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{place.name}</span>
                  {place.address && <span className="block truncate text-xs text-gray-500">{place.address}</span>}
                </span>
                {km !== null && <span className="shrink-0 text-xs text-gray-500">{km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(km < 10 ? 1 : 0)} km`}</span>}
              </button>
            );
          })}
        </div>
      )}
      {picked && <PlaceMap lat={lat} lng={lng} label={value} height={citiesOnly ? 110 : 150} />}
    </div>
  );
}
