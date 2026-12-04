"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { Region } from "@/data/guide.types";
import type { Locale } from "@/data/types";

function numberIcon(n: number, state: "on" | "off" | "dim") {
  const bg = state === "on" ? "#f98f00" : "#002a50";
  const fg = state === "on" ? "#1b1300" : "#ffffff";
  const size = state === "on" ? 40 : 32;
  const html = `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:${fg};border:3px solid #fff;box-shadow:0 4px 14px rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font:800 ${state === "on" ? 16 : 14}px Manrope,system-ui,sans-serif;opacity:${state === "dim" ? 0.45 : 1}">${n}</div>`;
  return L.divIcon({ html, className: "", iconSize: [size, size], iconAnchor: [size / 2, size / 2], tooltipAnchor: [0, -size / 2] });
}

function FitAll({ regions }: { regions: Region[] }) {
  const map = useMap();
  useEffect(() => {
    if (regions.length === 0) return;
    const b = L.latLngBounds(regions.map((r) => [r.lat, r.lng] as [number, number]));
    map.flyToBounds(b.pad(0.2), { duration: 0.7, maxZoom: 8 });
  }, [map, regions]);
  return null;
}

export default function RegionsMap({
  regions,
  matching,
  selected,
  onSelect,
  locale,
}: {
  regions: Region[];
  /** ids matching the active filter (null = all) */
  matching: Set<string> | null;
  selected: string | null;
  onSelect: (id: string) => void;
  locale: Locale;
}) {
  const visible = useMemo(() => (matching ? regions.filter((r) => matching.has(r.id)) : regions), [regions, matching]);
  return (
    <MapContainer center={[41.3, 64.5]} zoom={6} scrollWheelZoom={false} className="h-full w-full" attributionControl>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={18}
      />
      <FitAll regions={visible} />
      {regions.map((r, i) => {
        const state = selected === r.id ? "on" : matching && !matching.has(r.id) ? "dim" : "off";
        return (
          <Marker
            key={`${r.id}-${state}-${locale}`}
            position={[r.lat, r.lng]}
            icon={numberIcon(i + 1, state)}
            title={r.name[locale]}
            alt={r.name[locale]}
            keyboard
            zIndexOffset={state === "on" ? 1000 : 0}
            eventHandlers={{ click: () => onSelect(r.id) }}
          >
            <Tooltip direction="top">{r.name[locale]}</Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
