import type { CityId, L10n } from "./types";

/** Credit for any photo under public/images/** (Wikimedia Commons, free licence). */
export interface PhotoCredit {
  /** Public path, e.g. "/images/people/amir-timur.jpg" */
  src: string;
  /** Commons file page URL */
  sourceUrl: string;
  /** Plain-text author */
  author: string;
  /** e.g. "CC BY-SA 4.0", "Public domain" */
  license: string;
  licenseUrl: string;
  width: number;
  height: number;
}

// ---------- famous people ----------

export interface Monument {
  /** e.g. "Amir Temur haykali" / "Amir Timur equestrian statue" */
  title: L10n;
  /** Short location text, e.g. "Toşkent, Amir Temur xiyoboni" */
  location: L10n;
  lat: number;
  lng: number;
}

export interface Person {
  id: string;
  name: L10n;
  /** e.g. "1336–1405" */
  years: string;
  /** Short role, e.g. "Davlat arbobi, sarkarda" / "Statesman and conqueror" */
  role: L10n;
  /** 2–3 sentences, only well-established facts */
  bio: L10n;
  /** Public path of a monument/portrait photo, e.g. "/images/people/amir-timur.jpg" (optional) */
  image?: string;
  monuments: Monument[];
}

// ---------- cuisine ----------

export interface Dish {
  id: string;
  name: L10n;
  /** One–two sentences */
  description: L10n;
  /** Where it is typical, e.g. "Butun Özbekiston" */
  region: L10n;
  /** Public path of a photo, e.g. "/images/dishes/plov.jpg" */
  image?: string;
}

/** A real, verifiable street-food spot / bazaar / food area in a city. */
export interface StreetFoodSpot {
  id: string;
  cityId: CityId;
  name: L10n;
  /** What to eat there, 1–2 sentences */
  description: L10n;
  /** Text for a Google Maps search, in English */
  mapsQuery: string;
}

/** A real, well-known Uzbek-cuisine restaurant (name verified online). */
export interface Restaurant {
  id: string;
  cityId: CityId;
  /** Proper name as written by the restaurant (usually same in all languages) */
  name: string;
  /** 1–2 sentences: cuisine / what it's known for (no ratings, no prices) */
  description: L10n;
  /** Area / street, short */
  area: L10n;
  mapsQuery: string;
}

// ---------- hotels ----------

export interface Hotel {
  id: string;
  cityId: CityId;
  /** Official hotel name */
  name: string;
  /** Hotel star category if verified, otherwise undefined */
  stars?: 3 | 4 | 5;
  /** "international" chain, "boutique", "historic", "classic" */
  kind: "international" | "boutique" | "historic" | "classic";
  /** 1–2 sentences, facts only (no ratings, no prices) */
  description: L10n;
  area: L10n;
  mapsQuery: string;
}
