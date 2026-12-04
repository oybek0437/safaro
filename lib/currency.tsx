"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createPersistentStore, useStore } from "./store";
import { BCP47, useI18n } from "./i18n";

export const CURRENCIES = ["USD", "UZS", "KRW"] as const;
export type Currency = (typeof CURRENCIES)[number];

export interface Rates {
  /** UZS per 1 USD */
  usd: number;
  /** UZS per 1 KRW */
  krw: number;
  /** Rate date as given by the Central Bank (DD.MM.YYYY) */
  date: string | null;
  /** true when the CBU API was unavailable and fallback rates are used */
  approximate: boolean;
}

export const FALLBACK_RATES: Rates = {
  usd: 12600,
  krw: 9,
  date: null,
  approximate: true,
};

export const currencyStore = createPersistentStore<Currency>(
  "safaro.currency",
  "USD",
  CURRENCIES,
);

interface CurrencyValue {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  rates: Rates;
  loading: boolean;
  /** Format a USD amount in the selected currency */
  format: (usd: number) => string;
}

const CurrencyContext = createContext<CurrencyValue | null>(null);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const currency = useStore(currencyStore);
  const { locale, t } = useI18n();
  const [rates, setRates] = useState<Rates>(FALLBACK_RATES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/rates")
      .then((r) => (r.ok ? (r.json() as Promise<Rates>) : FALLBACK_RATES))
      .catch(() => FALLBACK_RATES)
      .then((data) => {
        if (cancelled) return;
        setRates(data);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const format = useCallback(
    (usd: number) => {
      const tag = BCP47[locale];
      if (currency === "USD") {
        return new Intl.NumberFormat(tag, {
          style: "currency",
          currency: "USD",
          minimumFractionDigits: 0,
          maximumFractionDigits: usd < 10 && usd % 1 !== 0 ? 1 : 0,
        }).format(usd);
      }
      const uzs = usd * rates.usd;
      if (currency === "UZS") {
        const rounded = uzs >= 10000 ? Math.round(uzs / 1000) * 1000 : Math.round(uzs / 100) * 100;
        return `${new Intl.NumberFormat(tag).format(rounded)} ${t("currency.sum")}`;
      }
      const krw = uzs / rates.krw;
      return new Intl.NumberFormat(tag, {
        style: "currency",
        currency: "KRW",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(Math.round(krw / 100) * 100);
    },
    [currency, locale, rates, t],
  );

  const value = useMemo(
    () => ({ currency, setCurrency: currencyStore.set, rates, loading, format }),
    [currency, rates, loading, format],
  );

  return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
}

export function useCurrency(): CurrencyValue {
  const ctx = useContext(CurrencyContext);
  if (!ctx) throw new Error("useCurrency must be used inside CurrencyProvider");
  return ctx;
}
