/**
 * The single contract between the UI and any "AI" backend.
 *
 * The UI only ever calls the functions of an `AIProvider` (see lib/ai/index.ts).
 * Today the provider is `mockProvider` (lib/ai/mock.ts). To connect a real AI,
 * add another implementation of this interface and switch it in index.ts.
 *
 * Text fields use `LocalizedText`: either a plain string (what a real AI would
 * return, already in the requested `locale`) or an object with all six
 * languages (what the mock returns, so the UI can switch language instantly).
 */
import type {
  CityId,
  FoodType,
  Interest,
  Locale,
  StayType,
  Tier,
} from "@/data/types";
import type { LocalizedText } from "@/lib/i18n";

export type TravelerType = "foreign" | "local";

// ---------- generatePlan ----------

export interface PlanRequest {
  traveler: TravelerType;
  cityId: CityId;
  /** 1–7 */
  days: number;
  /** 100–2000 */
  budgetUSD: number;
  /** Language for audio guides */
  audioLang: Locale;
  interests: Interest[];
  /** Current UI language (a real AI should answer in it) */
  locale: Locale;
}

export type StopKind = "place" | "meal" | "activity";

export interface PlanStop {
  /** "09:00" */
  time: string;
  kind: StopKind;
  title: LocalizedText;
  description: LocalizedText;
  priceUSD: number;
  /** Set when the stop is a known place with an audio guide */
  placeId?: string;
  lat?: number;
  lng?: number;
}

export interface PlanDay {
  day: number;
  stops: PlanStop[];
}

export const COST_CATEGORIES = [
  "stay",
  "food",
  "transport",
  "tickets",
  "reserve",
] as const;
export type CostCategory = (typeof COST_CATEGORIES)[number];

export interface PlanVariant {
  tier: Tier;
  days: PlanDay[];
  nights: number;
  costs: Record<CostCategory, number>;
  totalUSD: number;
}

export interface PlanResult {
  request: PlanRequest;
  variants: Record<Tier, PlanVariant>;
  /** ISO timestamp */
  generatedAt: string;
  /** "mock" while no real AI is connected */
  source: "mock" | "ai";
}

// ---------- translate ----------

export interface TranslateRequest {
  text: string;
  from: Locale;
  to: Locale;
}

export type TranslateResult =
  | { status: "ok"; text: string; source: "phrasebook" | "ai" }
  /** Translation service is not connected yet */
  | { status: "unavailable" };

// ---------- getAudioGuide ----------

export interface AudioGuideRequest {
  placeId: string;
  lang: Locale;
}

export interface AudioGuide {
  placeId: string;
  lang: Locale;
  title: string;
  text: string;
}

// ---------- getFoodPlaces / getStayPlaces ----------

export interface FoodRequest {
  cityId: CityId;
  tier: Tier;
  type: FoodType;
  locale: Locale;
}

export interface StayRequest {
  cityId: CityId;
  tier: Tier;
  type: StayType;
  locale: Locale;
}

export interface Recommendation {
  id: string;
  name: LocalizedText;
  description: LocalizedText;
  /** Food: average per person. Stay: per night. */
  priceUSD: number;
  /** Search text for Google Maps (English works best) */
  mapsQuery: string;
}

// ---------- provider ----------

export interface AIProvider {
  /** true for the sample-data implementation */
  readonly isMock: boolean;
  generatePlan(req: PlanRequest): Promise<PlanResult>;
  translate(req: TranslateRequest): Promise<TranslateResult>;
  getAudioGuide(req: AudioGuideRequest): Promise<AudioGuide>;
  getFoodPlaces(req: FoodRequest): Promise<Recommendation[]>;
  getStayPlaces(req: StayRequest): Promise<Recommendation[]>;
}
