"use client";

import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { LOCALES, type L10n, type Locale } from "@/data/types";
import { createPersistentStore, useStore } from "./store";
import uz from "@/messages/uz.json";
import en from "@/messages/en.json";
import ru from "@/messages/ru.json";
import ko from "@/messages/ko.json";
import fr from "@/messages/fr.json";
import de from "@/messages/de.json";

export type Messages = typeof uz;

const MESSAGES: Record<Locale, Messages> = { uz, en, ru, ko, fr, de };

type Leaves<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

export type MessageKey = Leaves<Messages>;

/** Native language names, used in every selector. */
export const LANGUAGE_NAMES: Record<Locale, string> = {
  uz: "O'zbekcha",
  en: "English",
  ru: "Русский",
  ko: "한국어",
  fr: "Français",
  de: "Deutsch",
};

/** BCP-47 tags for Intl, speech synthesis and recognition. */
export const BCP47: Record<Locale, string> = {
  uz: "uz-UZ",
  en: "en-US",
  ru: "ru-RU",
  ko: "ko-KR",
  fr: "fr-FR",
  de: "de-DE",
};

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

function detectLocale(): Locale | undefined {
  const langs = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  for (const lang of langs) {
    const base = lang?.toLowerCase().split("-")[0];
    if (isLocale(base)) return base;
  }
  return undefined;
}

export const localeStore = createPersistentStore<Locale>(
  "safaro.locale",
  "uz",
  LOCALES,
  detectLocale,
);

export type LocalizedText = string | L10n;

/** Read a localized value; plain strings (e.g. from a real AI) pass through. */
export function tx(text: LocalizedText | undefined, locale: Locale): string {
  if (text === undefined) return "";
  if (typeof text === "string") return text;
  return text[locale] ?? text.en ?? text.uz;
}

function lookup(messages: Messages, key: string): string | undefined {
  let cur: unknown = messages;
  for (const part of key.split(".")) {
    if (cur && typeof cur === "object" && part in cur) {
      cur = (cur as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return typeof cur === "string" ? cur : undefined;
}

export type TFunction = (
  key: MessageKey,
  vars?: Record<string, string | number>,
) => string;

interface I18nValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: TFunction;
  l: (text: LocalizedText | undefined) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale = useStore(localeStore);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const t = useCallback<TFunction>(
    (key, vars) => {
      let s = lookup(MESSAGES[locale], key) ?? lookup(MESSAGES.en, key) ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          s = s.replaceAll(`{${k}}`, String(v));
        }
      }
      return s;
    },
    [locale],
  );

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      setLocale: localeStore.set,
      t,
      l: (text) => tx(text, locale),
    }),
    [locale, t],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
