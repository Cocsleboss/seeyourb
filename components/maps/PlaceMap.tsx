"use client";

import dynamic from "next/dynamic";
import { ExternalLink } from "lucide-react";
import { openInMaps } from "@/components/maps/places";
import { t } from "@/lib/i18n";

const LeafletMap = dynamic(() => import("./LeafletMap").then((module) => module.LeafletMap), {
  ssr: false,
  loading: () => <div className="h-40 animate-pulse bg-gray-200 dark:bg-gray-800" />,
});

export function PlaceMap({ lat, lng, label, height = 170 }: { lat: number; lng: number; label: string; height?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl">
      <div className="relative">
        <LeafletMap lat={lat} lng={lng} label={label} height={height} />
        <button type="button" onClick={() => openInMaps(lat, lng, label)} className="absolute left-2 top-2 z-[500] inline-flex h-9 items-center gap-1.5 rounded-full bg-white px-3 text-sm font-semibold text-brand-700 shadow dark:bg-gray-900 dark:text-brand-300">
          <ExternalLink className="h-4 w-4" />{t("openInMaps")}
        </button>
      </div>
    </div>
  );
}
