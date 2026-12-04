import type { CityId, L10n } from "./types";

/**
 * Image ids used across the desktop home page. Files live at
 * public/images/<id>.jpg; credits are in data/imageCredits.ts.
 */
export const IMAGE_IDS = [
  // hero slideshow (wide landscape)
  "hero-registan",
  "hero-khiva",
  "hero-bukhara",
  "hero-tashkent-city",
  "hero-mountains",
  // historical landmarks
  "landmark-registan",
  "landmark-shahizinda",
  "landmark-gur-emir",
  "landmark-poi-kalyan",
  "landmark-ark",
  "landmark-kalta-minor",
  "landmark-ak-saray",
  "landmark-khudayar-khan",
  // dishes
  "dish-plov",
  "dish-samsa",
  "dish-lagman",
  "dish-shashlik",
  "dish-non",
  "dish-manti",
  "dish-shurpa",
  "dish-norin",
  // food streets & bazaars
  "food-chorsu",
  "food-siab",
  "food-plov-center",
  "food-lyabi-hauz",
  "food-alay",
  // modern Uzbekistan
  "modern-tashkent-city",
  "modern-tv-tower",
  "modern-metro",
  "modern-minor-mosque",
  "modern-forums-palace",
  "modern-humo-arena",
  // promo banners
  "promo-silk-road",
  "promo-navruz",
  "promo-mountains",
  // Central Asia
  "ca-kazakhstan",
  "ca-kyrgyzstan",
  "ca-tajikistan",
  "ca-turkmenistan",
] as const;
export type ImageId = (typeof IMAGE_IDS)[number];

export interface ImageCredit {
  id: ImageId;
  /** Commons file page, e.g. https://commons.wikimedia.org/wiki/File:Registan.jpg */
  sourceUrl: string;
  /** Plain-text author name (HTML stripped) */
  author: string;
  /** e.g. "CC BY-SA 4.0", "Public domain" */
  license: string;
  licenseUrl: string;
  width: number;
  height: number;
}

export interface ShowcaseItem {
  id: string;
  image: ImageId;
  title: L10n;
  /** One sentence, ≤ 20 words */
  description: L10n;
  /** Short location label, e.g. "Samarqand" / "Samarkand" */
  location: L10n;
  /** If set, "explore" links to /map?city=<cityId> */
  cityId?: CityId;
}

export interface HeroSlide {
  image: ImageId;
  /** Small label above the headline, e.g. "Samarqand · Registon" */
  place: L10n;
  headline: L10n;
  subline: L10n;
}

export interface Promo {
  id: string;
  image: ImageId;
  badge: L10n;
  title: L10n;
  description: L10n;
  cta: L10n;
  /** internal link, e.g. "/plan?city=samarkand" */
  href: string;
}

export interface Country {
  id: "kazakhstan" | "kyrgyzstan" | "tajikistan" | "turkmenistan";
  image: ImageId;
  name: L10n;
  /** Famous place shown in the photo, e.g. "Charyn Canyon" */
  highlight: L10n;
  tagline: L10n;
}
