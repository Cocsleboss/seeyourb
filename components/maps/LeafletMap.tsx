"use client";

import { useEffect, useRef } from "react";

export function LeafletMap({ lat, lng, label, height = 170 }: { lat: number; lng: number; label: string; height?: number }) {
  const target = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!target.current) return;
    let map: import("leaflet").Map | undefined;
    let disposed = false;
    void import("leaflet").then((leaflet) => {
      if (disposed || !target.current) return;
      const markerIcon = leaflet.divIcon({
        className: "seeu-map-marker",
        html: '<span aria-hidden="true"></span>',
        iconSize: [36, 36],
        iconAnchor: [18, 33],
      });
      map = leaflet.map(target.current, { zoomControl: false, scrollWheelZoom: false }).setView([lat, lng], 15);
      leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map);
      leaflet.marker([lat, lng], { icon: markerIcon, title: label }).addTo(map);
    });
    return () => {
      disposed = true;
      map?.remove();
    };
  }, [lat, lng, label]);

  return <div ref={target} className="w-full bg-gray-200 dark:bg-gray-800" style={{ height }} aria-label={label} />;
}
