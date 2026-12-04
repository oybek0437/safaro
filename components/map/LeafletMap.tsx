"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import L from "leaflet";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import { CITIES } from "@/data/cities";
import type { City, CityId, Locale } from "@/data/types";

const UZ_CENTER: [number, number] = [40.6, 66.0];

function pinIcon(kind: "city" | "place", active = false) {
  const size = kind === "city" ? 38 : 30;
  const fill = kind === "city" ? "#002a50" : active ? "#f98f00" : "#00a9f3";
  const html = `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path fill="${fill}" stroke="#fff" stroke-width="1.6" d="M12 1.8a7.6 7.6 0 0 0-7.6 7.6c0 5.4 7.6 12.8 7.6 12.8s7.6-7.4 7.6-12.8A7.6 7.6 0 0 0 12 1.8z"/><circle cx="12" cy="9.4" r="2.9" fill="${kind === "city" ? "#f98f00" : "#fff"}"/></svg>`;
  return L.divIcon({
    html,
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size - 2],
    tooltipAnchor: [0, -size + 6],
  });
}

function FlyTo({ city, placeId }: { city: City | null; placeId: string | null }) {
  const map = useMap();
  useEffect(() => {
    const place = city?.places.find((p) => p.id === placeId);
    if (place) {
      map.flyTo([place.lat, place.lng], Math.max(map.getZoom(), 15), { duration: 0.8 });
    } else if (city) {
      const bounds = L.latLngBounds(city.places.map((p) => [p.lat, p.lng] as [number, number]));
      map.flyToBounds(bounds.pad(0.25), { duration: 0.9, maxZoom: city.zoom + 1 });
    } else {
      map.flyTo(UZ_CENTER, 6, { duration: 0.8 });
    }
  }, [map, city, placeId]);
  return null;
}

export default function LeafletMap({
  city,
  selectedPlaceId,
  onSelectCity,
  onSelectPlace,
  locale,
  labels,
}: {
  city: City | null;
  selectedPlaceId: string | null;
  onSelectCity: (id: CityId) => void;
  onSelectPlace: (id: string) => void;
  locale: Locale;
  labels: { cityMarker: string; placeMarker: string };
}) {
  const cityIcon = useMemo(() => pinIcon("city"), []);
  const placeIcon = useMemo(() => pinIcon("place"), []);
  const activeIcon = useMemo(() => pinIcon("place", true), []);
  const selected = city?.places.find((p) => p.id === selectedPlaceId);

  return (
    <MapContainer center={UZ_CENTER} zoom={6} scrollWheelZoom className="h-full w-full" attributionControl>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <FlyTo city={city} placeId={selected?.id ?? null} />
      {CITIES.map((c) => (
        <Marker
          key={`${c.id}-${locale}`}
          position={[c.lat, c.lng]}
          icon={cityIcon}
          title={`${labels.cityMarker}: ${c.name[locale]}`}
          alt={c.name[locale]}
          keyboard
          eventHandlers={{ click: () => onSelectCity(c.id) }}
          opacity={city && city.id !== c.id ? 0.55 : 1}
        >
          <Tooltip key={city ? "hover" : "perm"} direction="top" permanent={!city} interactive>
            {c.name[locale]}
          </Tooltip>
        </Marker>
      ))}
      {city?.places.map((p) => (
        <Marker
          key={`${p.id}-${locale}`}
          position={[p.lat, p.lng]}
          icon={p.id === selectedPlaceId ? activeIcon : placeIcon}
          title={`${labels.placeMarker}: ${p.name[locale]}`}
          alt={p.name[locale]}
          keyboard
          zIndexOffset={p.id === selectedPlaceId ? 1000 : 500}
          eventHandlers={{ click: () => onSelectPlace(p.id) }}
        >
          <Tooltip key={p.id === selectedPlaceId ? "sel" : "n"} direction="top" permanent={p.id === selectedPlaceId} interactive>
            {p.name[locale]}
          </Tooltip>
        </Marker>
      ))}
    </MapContainer>
  );
}
