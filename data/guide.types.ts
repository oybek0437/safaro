import type { CityId, L10n } from "./types";

/**
 * Country-agnostic travel-guide template.
 * Each country (Uzbekistan now; Kazakhstan, Kyrgyzstan, Tajikistan, Turkmenistan later)
 * is one `CountryGuide` file in data/guides/<country>.ts — the /regions page renders any of them.
 */

export const ACTIVITY_IDS = [
  "history",
  "food",
  "mountains",
  "desert",
  "crafts",
  "pilgrimage",
  "nature",
  "city",
  "photo",
  "shopping",
] as const;
export type ActivityId = (typeof ACTIVITY_IDS)[number];

export type Season = "spring" | "summer" | "autumn" | "winter";

export interface Region {
  id: string;
  name: L10n;
  /** One short line, e.g. "Heart of the Silk Road" */
  tagline: L10n;
  /** 2–3 sentences overview */
  summary: L10n;
  /** Public path of a photo, e.g. "/images/regions/karakalpakstan.jpg" */
  image: string;
  /** Approximate centre for the overview map */
  lat: number;
  lng: number;
  /** Best months to visit */
  bestSeasons: Season[];
  /** Suggested stay, e.g. "2–3" (days) */
  days: string;
  /** 4–6 must-see things */
  highlights: L10n[];
  /** Which activities this region is great for (ordered by strength) */
  activities: ActivityId[];
  /** How to get there from the capital: 1–2 sentences (train/flight/car, typical times) */
  gettingThere: L10n;
  /** 1–2 practical tips */
  tips: L10n[];
  /** If the region has a full city page in Safaro (map/plan) */
  cityId?: CityId;
}

export interface CountryGuide {
  id: string;
  name: L10n;
  /** 2–3 sentence intro to the country */
  intro: L10n;
  regions: Region[];
}
