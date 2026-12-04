import type { CountryGuide } from "../guide.types";
import { UZBEKISTAN } from "./uzbekistan";

/** All country guides. Add Kazakhstan, Kyrgyzstan, … here as data/guides/<id>.ts files. */
export const GUIDES: Record<string, CountryGuide> = {
  [UZBEKISTAN.id]: UZBEKISTAN,
};

export const DEFAULT_GUIDE = UZBEKISTAN;
