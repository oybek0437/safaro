import { BedDouble, Compass, Crown, Landmark, ShoppingBasket, Soup, type LucideIcon } from "lucide-react";
import type { Top10Id } from "@/data/top10.types";

export const TOP10_ICONS: Record<Top10Id, LucideIcon> = {
  activities: Compass,
  places: Landmark,
  dishes: Soup,
  hotels: Crown,
  budget: BedDouble,
  markets: ShoppingBasket,
};

/** Representative cover photo per list (existing hero/showcase images). */
export const TOP10_COVERS: Record<Top10Id, string> = {
  activities: "/images/hero-mountains.jpg",
  places: "/images/hero-registan.jpg",
  dishes: "/images/dish-plov.jpg",
  hotels: "/images/hero-tashkent-city.jpg",
  budget: "/images/hero-bukhara.jpg",
  markets: "/images/food-chorsu.jpg",
};
