"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/data/types";
import { BCP47 } from "./i18n";

// ---------- Speech synthesis (text → voice) ----------

function synthSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

let voicesCache: SpeechSynthesisVoice[] = [];

function subscribeVoices(cb: () => void) {
  if (!synthSupported()) return () => {};
  const update = () => {
    voicesCache = window.speechSynthesis.getVoices();
    cb();
  };
  update();
  window.speechSynthesis.addEventListener("voiceschanged", update);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", update);
}

const EMPTY: SpeechSynthesisVoice[] = [];

/** Reactive list of available voices ([] on the server / unsupported). */
export function useVoices(): SpeechSynthesisVoice[] {
  return useSyncExternalStore(
    subscribeVoices,
    () => voicesCache,
    () => EMPTY,
  );
}

export function findVoice(voices: SpeechSynthesisVoice[], locale: Locale) {
  const tag = BCP47[locale].toLowerCase();
  return (
    voices.find((v) => v.lang.toLowerCase().replace("_", "-") === tag) ??
    voices.find((v) => v.lang.toLowerCase().startsWith(locale))
  );
}

/**
 * Speak text in a language. Returns helpers to track speaking state.
 * `speak` resolves the voice at call time so freshly loaded voices work.
 */
export function useSpeaker() {
  const voices = useVoices();
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (synthSupported()) window.speechSynthesis.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    if (synthSupported()) window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, []);

  const speak = useCallback(
    (text: string, locale: Locale, id = "default") => {
      if (!synthSupported() || !text) return false;
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = BCP47[locale];
      const voice = findVoice(synth.getVoices(), locale);
      if (voice) u.voice = voice;
      u.rate = 0.95;
      u.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
      u.onerror = () => setSpeakingId((cur) => (cur === id ? null : cur));
      setSpeakingId(id);
      synth.speak(u);
      return true;
    },
    [],
  );

  const hasVoice = useCallback(
    (locale: Locale) => !!findVoice(voices, locale),
    [voices],
  );

  return {
    supported: synthSupported(),
    voicesLoaded: voices.length > 0,
    hasVoice,
    speak,
    stop,
    speakingId,
  };
}

// ---------- Speech recognition (voice → text) ----------

interface RecognitionResultEvent {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}

export interface Recognition {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

type RecognitionCtor = new () => Recognition;

export function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const noop = () => () => {};

export function useRecognitionSupported(): boolean {
  return useSyncExternalStore(
    noop,
    () => getRecognitionCtor() !== null,
    () => false,
  );
}

export type { RecognitionResultEvent };
