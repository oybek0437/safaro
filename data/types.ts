export const LOCALES = ["uz", "en", "ru", "ko", "fr", "de"] as const;
export type Locale = (typeof LOCALES)[number];

/** A string translated into all six supported languages. */
export type L10n = Record<Locale, string>;

export const CITY_IDS = [
  "samarkand",
  "bukhara",
  "khiva",
  "tashkent",
  "shahrisabz",
  "fergana",
] as const;
export type CityId = (typeof CITY_IDS)[number];

export const INTERESTS = [
  "history",
  "culture",
  "nature",
  "food",
  "adventure",
] as const;
export type Interest = (typeof INTERESTS)[number];

export interface Place {
  /** Unique, kebab-case, e.g. "samarkand-registan" */
  id: string;
  name: L10n;
  /** One short sentence (max ~20 words) */
  description: L10n;
  lat: number;
  lng: number;
  /** Approximate entry ticket in USD. 0 = free. */
  price: { foreign: number; local: number };
  /** Main interest this place matches */
  interests: Interest[];
  /** 70–90 word audio guide text per language */
  audio: L10n;
}

export interface City {
  id: CityId;
  name: L10n;
  lat: number;
  lng: number;
  zoom: number;
  /** Relative cost level, 1 = average (Samarkand). Tashkent ~1.15, Fergana ~0.85 */
  costFactor: number;
  /**
   * 5 neighbourhood phrases used to describe food/stay places without inventing
   * real business names. Each is a full prepositional phrase in that language,
   * e.g. uz "Registon yaqinidagi", en "near the Registan", ru "рядом с Регистаном",
   * ko "레기스탄 근처의", fr "près du Registan", de "nahe dem Registan".
   */
  areas: L10n[];
  /** Exactly 6 places */
  places: Place[];
}

export type Tier = "economy" | "premium";
export type FoodType = "restaurant" | "cafe";
export type StayType = "hotel" | "guesthouse";

/**
 * Food / stay recommendations are built from templates + a city's `areas`
 * so we never invent real business names. `name` contains the placeholder
 * "{area}", which is replaced with city.areas[areaIndex] in the same language.
 */
export interface FoodTemplate {
  id: string;
  tier: Tier;
  type: FoodType;
  /** 0–4: which of the city's 5 areas to use */
  areaIndex: number;
  name: L10n;
  description: L10n;
  /** Average price per person in USD at costFactor 1 */
  priceUSD: number;
}

export interface StayTemplate {
  id: string;
  tier: Tier;
  type: StayType;
  areaIndex: number;
  name: L10n;
  description: L10n;
  /** Price per night (room for 2) in USD at costFactor 1 */
  priceUSD: number;
}

/** Generic activity usable in any city (no city name inside the text). */
export interface Activity {
  id: string;
  interests: Interest[];
  title: L10n;
  description: L10n;
  price: { economy: number; premium: number };
}

/** Lunch / dinner stop template; title contains "{area}". */
export interface MealTemplate {
  id: string;
  meal: "lunch" | "dinner";
  tier: Tier;
  title: L10n;
  description: L10n;
  priceUSD: number;
}

export type PhraseCategory =
  | "greeting"
  | "shopping"
  | "directions"
  | "food"
  | "emergency"
  | "transport";

export interface Phrase {
  id: string;
  category: PhraseCategory;
  text: L10n;
}
