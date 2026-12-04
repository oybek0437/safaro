/**
 * Mock AI provider: builds answers from the sample data in /data and waits
 * 0.5–1 s so the UI behaves like it does with a real network request.
 */
import { getCity, findPlace } from "@/data/cities";
import { ACTIVITIES } from "@/data/activities";
import { MEAL_TEMPLATES } from "@/data/meals";
import { FOOD_TEMPLATES } from "@/data/food";
import { STAY_TEMPLATES } from "@/data/stay";
import { PHRASES } from "@/data/phrases";
import { toNewUzbek } from "@/lib/uzLatin";
import {
  LOCALES,
  type Activity,
  type City,
  type Interest,
  type L10n,
  type Locale,
  type Place,
  type Tier,
} from "@/data/types";
import type {
  AIProvider,
  CostCategory,
  PlanDay,
  PlanRequest,
  PlanStop,
  PlanVariant,
  Recommendation,
} from "./types";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const fakeLatency = () => sleep(500 + Math.random() * 500);

/** Replace "{area}" in every language with the matching area phrase. */
function withArea(template: L10n, area: L10n): L10n {
  const out = {} as L10n;
  for (const l of LOCALES) out[l] = template[l].replaceAll("{area}", area[l]);
  return out;
}

const round = (n: number) => Math.round(n * 10) / 10;

const score = (tags: Interest[], wanted: Interest[]) =>
  tags.filter((t) => wanted.includes(t)).length;

function sortByInterest<T extends { interests: Interest[] }>(
  items: T[],
  wanted: Interest[],
): T[] {
  return items
    .map((item, i) => ({ item, i, s: score(item.interests, wanted) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.item);
}

const TIER_COSTS: Record<Tier, { night: number; transportDay: number; snacksDay: number }> = {
  economy: { night: 24, transportDay: 4, snacksDay: 3 },
  premium: { night: 105, transportDay: 22, snacksDay: 8 },
};

function buildVariant(req: PlanRequest, city: City, tier: Tier): PlanVariant {
  const f = city.costFactor;
  const places = sortByInterest(city.places, req.interests);
  const activities = sortByInterest(ACTIVITIES, req.interests);
  const lunches = MEAL_TEMPLATES.filter((m) => m.tier === tier && m.meal === "lunch");
  const dinners = MEAL_TEMPLATES.filter((m) => m.tier === tier && m.meal === "dinner");

  let pi = 0;
  let ai = 0;
  const nextActivity = (): Activity => activities[ai++ % activities.length];

  const placeStop = (time: string, p: Place): PlanStop => ({
    time,
    kind: "place",
    title: p.name,
    description: p.description,
    priceUSD: req.traveler === "local" ? p.price.local : p.price.foreign,
    placeId: p.id,
    lat: p.lat,
    lng: p.lng,
  });
  const activityStop = (time: string, a: Activity): PlanStop => ({
    time,
    kind: "activity",
    title: a.title,
    description: a.description,
    priceUSD: round(a.price[tier] * f),
  });
  const sight = (time: string): PlanStop =>
    pi < places.length ? placeStop(time, places[pi++]) : activityStop(time, nextActivity());

  const days: PlanDay[] = [];
  let food = 0;
  let tickets = 0;

  for (let d = 1; d <= req.days; d++) {
    const area = city.areas[(d - 1) % city.areas.length];
    const dinnerArea = city.areas[(d + 1) % city.areas.length];
    const lunchT = lunches[(d - 1) % lunches.length];
    const dinnerT = dinners[(d - 1) % dinners.length];

    const stops: PlanStop[] = [
      sight("09:00"),
      {
        time: "12:30",
        kind: "meal",
        title: withArea(lunchT.title, area),
        description: lunchT.description,
        priceUSD: round(lunchT.priceUSD * f),
      },
      sight("14:30"),
    ];
    // 5 stops on most days; 4 on every second day to keep it relaxed.
    if (d % 2 === 1 || req.days === 1) stops.push(activityStop("17:30", nextActivity()));
    stops.push({
      time: "19:30",
      kind: "meal",
      title: withArea(dinnerT.title, dinnerArea),
      description: dinnerT.description,
      priceUSD: round(dinnerT.priceUSD * f),
    });

    for (const s of stops) {
      if (s.kind === "meal") food += s.priceUSD;
      else tickets += s.priceUSD;
    }
    food += TIER_COSTS[tier].snacksDay * f;
    days.push({ day: d, stops });
  }

  const nights = Math.max(1, req.days - 1);
  const stay = TIER_COSTS[tier].night * nights * f;
  const transport = TIER_COSTS[tier].transportDay * req.days * f;
  const subtotal = stay + food + transport + tickets;
  const costs: Record<CostCategory, number> = {
    stay: Math.round(stay),
    food: Math.round(food),
    transport: Math.round(transport),
    tickets: Math.round(tickets),
    reserve: Math.round(subtotal * 0.1),
  };
  const totalUSD = Object.values(costs).reduce((a, b) => a + b, 0);

  return { tier, days, nights, costs, totalUSD };
}

function mapsQuery(name: L10n, city: City) {
  return `${name.en}, ${city.name.en}, Uzbekistan`;
}

function normalize(s: string, lang: Locale) {
  return (lang === "uz" ? toNewUzbek(s) : s)
    .toLowerCase()
    .replace(/[.,!?¿¡'’ʼ"«»]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const mockProvider: AIProvider = {
  isMock: true,

  async generatePlan(req) {
    await fakeLatency();
    const city = getCity(req.cityId);
    return {
      request: req,
      variants: {
        economy: buildVariant(req, city, "economy"),
        premium: buildVariant(req, city, "premium"),
      },
      generatedAt: new Date().toISOString(),
      source: "mock",
    };
  },

  async translate({ text, from, to }) {
    await fakeLatency();
    const wanted = normalize(text, from);
    const hit = PHRASES.find((p) => normalize(p.text[from], from) === wanted);
    if (hit) return { status: "ok", text: hit.text[to], source: "phrasebook" };
    return { status: "unavailable" };
  },

  async getAudioGuide({ placeId, lang }) {
    await fakeLatency();
    const found = findPlace(placeId);
    if (!found) throw new Error(`Unknown place: ${placeId}`);
    return {
      placeId,
      lang,
      title: found.place.name[lang],
      text: found.place.audio[lang],
    };
  },

  async getFoodPlaces({ cityId, tier, type }) {
    await fakeLatency();
    const city = getCity(cityId);
    return FOOD_TEMPLATES.filter((t) => t.tier === tier && t.type === type)
      .slice(0, 5)
      .map<Recommendation>((t) => {
        const name = withArea(t.name, city.areas[t.areaIndex % city.areas.length]);
        return {
          id: `${city.id}-${t.id}`,
          name,
          description: t.description,
          priceUSD: round(t.priceUSD * city.costFactor),
          mapsQuery: mapsQuery(name, city),
        };
      });
  },

  async getStayPlaces({ cityId, tier, type }) {
    await fakeLatency();
    const city = getCity(cityId);
    return STAY_TEMPLATES.filter((t) => t.tier === tier && t.type === type)
      .slice(0, 5)
      .map<Recommendation>((t) => {
        const name = withArea(t.name, city.areas[t.areaIndex % city.areas.length]);
        return {
          id: `${city.id}-${t.id}`,
          name,
          description: t.description,
          priceUSD: Math.round(t.priceUSD * city.costFactor),
          mapsQuery: mapsQuery(name, city),
        };
      });
  },
};
