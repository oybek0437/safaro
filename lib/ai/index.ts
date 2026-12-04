/**
 * Entry point for every AI feature in the app.
 *
 * UI code imports ONLY from "@/lib/ai". To plug in a real AI, create a new
 * file in this folder that implements `AIProvider` (see ./types.ts) and
 * change the line below. See README → "Connecting AI".
 */
import { mockProvider } from "./mock";
import type { AIProvider } from "./types";

export const ai: AIProvider = mockProvider;

export const generatePlan: AIProvider["generatePlan"] = (r) => ai.generatePlan(r);
export const translate: AIProvider["translate"] = (r) => ai.translate(r);
export const getAudioGuide: AIProvider["getAudioGuide"] = (r) => ai.getAudioGuide(r);
export const getFoodPlaces: AIProvider["getFoodPlaces"] = (r) => ai.getFoodPlaces(r);
export const getStayPlaces: AIProvider["getStayPlaces"] = (r) => ai.getStayPlaces(r);

export * from "./types";
