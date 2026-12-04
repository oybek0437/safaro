/**
 * All cities and their places.
 *
 * To add a new city:
 *   1. Add its id to CITY_IDS in data/types.ts
 *   2. Create data/cities/<id>.ts exporting a `City` (6 places, 5 areas)
 *   3. Import it below and add it to CITIES
 * City and place names live in the data file itself (L10n), so no
 * messages/*.json changes are needed.
 */
import type { City, CityId, Place } from "./types";
import { samarkand } from "./cities/samarkand";
import { bukhara } from "./cities/bukhara";
import { khiva } from "./cities/khiva";
import { tashkent } from "./cities/tashkent";
import { shahrisabz } from "./cities/shahrisabz";
import { fergana } from "./cities/fergana";

export const CITIES: City[] = [
  samarkand,
  bukhara,
  khiva,
  tashkent,
  shahrisabz,
  fergana,
];

export function getCity(id: CityId | string): City {
  return CITIES.find((c) => c.id === id) ?? CITIES[0];
}

export function isCityId(id: string | null | undefined): id is CityId {
  return !!id && CITIES.some((c) => c.id === id);
}

export function findPlace(placeId: string): { city: City; place: Place } | null {
  for (const city of CITIES) {
    const place = city.places.find((p) => p.id === placeId);
    if (place) return { city, place };
  }
  return null;
}
