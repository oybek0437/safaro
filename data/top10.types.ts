import type { L10n } from "./types";

export const TOP10_IDS = ["activities", "places", "dishes", "hotels", "budget", "markets"] as const;
export type Top10Id = (typeof TOP10_IDS)[number];

export interface Top10Item {
  id: string;
  /** Item title (a proper name stays as written, but still give all 6 languages) */
  title: L10n;
  /** 1–2 sentences: why it's in the top 10 (facts only, no ratings/prices) */
  description: L10n;
  /** Where, e.g. "Samarqand" / "Samarkand" */
  where: L10n;
  /** Public path of a photo under /images/..., optional */
  image?: string;
  /** Internal link to more info, e.g. "/places", "/cuisine", "/regions?activity=desert" */
  href?: string;
  /** English Google Maps search text for real venues (hotels, markets, places) */
  mapsQuery?: string;
}

export interface Top10List {
  id: Top10Id;
  /** Exactly 10 items, ranked */
  items: Top10Item[];
}
