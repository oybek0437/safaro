"use client";

import { useCurrency } from "@/lib/currency";
import { useI18n } from "@/lib/i18n";

/** "1 USD = 12 057 so'm · CBU 04.12.2026" or an "approximate rate" note. */
export function RateInfo({ compact = false }: { compact?: boolean }) {
  const { t, locale } = useI18n();
  const { rates, loading } = useCurrency();
  if (loading) return <span>{t("currency.loading")}</span>;
  const usd = new Intl.NumberFormat(locale).format(Math.round(rates.usd));
  const base = `1 USD = ${usd} ${t("currency.sum")}`;
  if (rates.approximate) {
    return (
      <span>
        {base} · <strong className="font-semibold">{t("currency.approximate")}</strong>
      </span>
    );
  }
  return (
    <span>
      {base} · {compact ? "" : `${t("currency.source")} `}
      {t("currency.date", { date: rates.date ?? "" })}
    </span>
  );
}
