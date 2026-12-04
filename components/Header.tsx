"use client";

import Image from "next/image";
import Link from "next/link";
import { Globe, Moon, Sun, Wallet } from "lucide-react";
import { LOCALES, type Locale } from "@/data/types";
import { LANGUAGE_NAMES, useI18n } from "@/lib/i18n";
import { CURRENCIES, useCurrency, type Currency } from "@/lib/currency";
import { applyTheme, themeStore } from "@/lib/theme";
import { useStore } from "@/lib/store";

/** A compact pill that shows a short label but uses a native <select> for access. */
function PillSelect<T extends string>({
  label,
  icon,
  value,
  display,
  options,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  value: T;
  display: string;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="relative flex h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-sm font-bold text-ink focus-within:ring-3 focus-within:ring-sky">
      <span aria-hidden="true" className="text-muted">
        {icon}
      </span>
      <span aria-hidden="true">{display}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export function Header() {
  const { locale, setLocale, t } = useI18n();
  const { currency, setCurrency } = useCurrency();
  const theme = useStore(themeStore);
  const nextTheme = theme === "dark" ? "light" : "dark";

  return (
    <header className="sticky top-0 z-[1100] border-b border-line/70 bg-bg/85 backdrop-blur-md">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-lg focus:bg-gold focus:px-3 focus:py-2 focus:text-gold-ink"
      >
        {t("common.skipToContent")}
      </a>
      <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-2 px-3">
        <Link href="/" aria-label={t("nav.home")} className="flex shrink-0 items-center rounded-xl">
          <span className="flex h-11 items-center rounded-xl px-1 dark:bg-white/95">
            <Image
              src="/logo-wide.png"
              alt="Safaro"
              width={1400}
              height={467}
              priority
              className="h-9 w-auto min-[400px]:h-10"
            />
          </span>
        </Link>
        <div className="flex items-center gap-1.5">
          <PillSelect<Locale>
            label={t("header.language")}
            icon={<Globe size={16} />}
            value={locale}
            display={locale.toUpperCase()}
            options={LOCALES.map((l) => ({ value: l, label: LANGUAGE_NAMES[l] }))}
            onChange={setLocale}
          />
          <PillSelect<Currency>
            label={t("header.currency")}
            icon={<Wallet size={16} />}
            value={currency}
            display={currency}
            options={CURRENCIES.map((c) => ({ value: c, label: t(`currency.names.${c}`) }))}
            onChange={setCurrency}
          />
          <button
            type="button"
            onClick={() => {
              themeStore.set(nextTheme);
              applyTheme(nextTheme);
            }}
            aria-label={nextTheme === "dark" ? t("header.darkMode") : t("header.lightMode")}
            className="flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink hover:bg-surface-2"
          >
            {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}
