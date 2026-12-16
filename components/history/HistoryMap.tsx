"use client";

import { MapPinOff, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Rendezvous } from "@/lib/domain/models";
import { useHistory } from "@/lib/data/queries";
import { Card } from "@/components/ui/Card";
import { ErrorCard } from "@/components/ui/Feedback";
import { RdvRow } from "@/components/shared/RdvRow";
import { t } from "@/lib/i18n";

interface PlaceGroup {
  key: string;
  lat: number;
  lng: number;
  rdvs: Rendezvous[];
}

export function HistoryMap() {
  const mapElement = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const history = useHistory();
  const places = useMemo(() => {
    const groups = new Map<string, PlaceGroup>();
    for (const rdv of history.data ?? []) {
      const lat = rdv.event?.lat;
      const lng = rdv.event?.lng;
      if (lat === null || lat === undefined || lng === null || lng === undefined) continue;
      const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
      const place = groups.get(key) ?? { key, lat, lng, rdvs: [] };
      place.rdvs.push(rdv);
      groups.set(key, place);
    }
    return [...groups.values()].map((place) => ({ ...place, rdvs: [...place.rdvs].sort((a, b) => b.appointmentAt.getTime() - a.appointmentAt.getTime()) }));
  }, [history.data]);

  useEffect(() => {
    if (!mapElement.current || history.isLoading || history.isError) return;
    let disposed = false;
    let map: import("leaflet").Map | undefined;
    void import("leaflet").then((leaflet) => {
      if (disposed || !mapElement.current) return;
      map = leaflet.map(mapElement.current, { zoomControl: false, scrollWheelZoom: false });
      leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map);
      const markers = places.map((place) => {
        const marker = leaflet.circleMarker([place.lat, place.lng], {
          radius: 11,
          color: "#ffffff",
          weight: 3,
          fillColor: place.rdvs.every((rdv) => rdv.status === "annule") ? "#6b7280" : "#6b4eff",
          fillOpacity: 1,
        }).addTo(map!);
        marker.bindTooltip(String(place.rdvs.length), { permanent: place.rdvs.length > 1, direction: "top", offset: [0, -8] });
        marker.on("click", () => setSelected(place.key));
        return marker;
      });
      if (places.length === 0) map.setView([50.85, 4.35], 5);
      else if (places.length === 1) map.setView([places[0].lat, places[0].lng], 14);
      else map.fitBounds(leaflet.featureGroup(markers).getBounds().pad(0.18), { maxZoom: 14 });
    });
    return () => {
      disposed = true;
      map?.remove();
    };
  }, [history.isLoading, history.isError, places]);

  const selectedPlace = places.find((place) => place.key === selected);
  return (
    <div className="relative">
      {history.isError ? <div className="p-4"><ErrorCard error={history.error} onRetry={() => void history.refetch()} /></div> : history.isLoading ? <div className="h-[70dvh] animate-pulse bg-gray-200 dark:bg-gray-800" /> : <>
        <div ref={mapElement} className="h-[calc(100dvh-8rem)] min-h-[420px] w-full bg-gray-200 dark:bg-gray-800" aria-label={t("historyMap")} />
        {places.length === 0 && <Card className="absolute left-4 right-4 top-4 flex items-center gap-3 shadow-lg"><MapPinOff className="h-5 w-5 shrink-0 text-gray-500" /><p className="text-sm text-gray-600 dark:text-gray-300">{t("historyMapEmpty")}</p></Card>}
        {selectedPlace && <Card className="absolute bottom-4 left-4 right-4 max-h-[45%] overflow-y-auto p-0 shadow-xl">
          <div className="sticky top-0 flex items-center gap-2 border-b border-gray-100 bg-white px-4 py-2 dark:border-gray-800 dark:bg-gray-900">
            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-gray-500">
              {selectedPlace.rdvs[0]?.location ?? t("historyMap")}
              {selectedPlace.rdvs.length > 1 && ` · ${t("nEventsHere", { n: selectedPlace.rdvs.length })}`}
            </span>
            <button type="button" aria-label={t("close")} onClick={() => setSelected(null)} className="rounded-full p-1 text-gray-500"><X className="h-5 w-5" /></button>
          </div>
          {selectedPlace.rdvs.map((rdv) => <div key={rdv.id} className="border-b border-gray-100 last:border-0 dark:border-gray-800"><RdvRow rdv={rdv} /></div>)}
        </Card>}
      </>}
    </div>
  );
}
