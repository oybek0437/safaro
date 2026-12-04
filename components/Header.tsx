"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { Globe, Moon, Route, Sun, Wallet } from "lucide-react";
import { LOCALES, type Locale } from "@/data/types";
import { LANGUAGE_NAMES, useI18n, type MessageKey } from "@/lib/i18n";
import { CURRENCIES, useCurrency, type Currency } from "@/lib/currency";
import { applyTheme, themeStore } from "@/lib/theme";
import { useStore } from "@/lib/store";
import { cx } from "./ui";

/** Section links shown in the desktop header (anchors live on the home page). */
export const SITE_LINKS: { href: string; key: MessageKey }[] = [
  { href: "/regions", key: "site.nav.regions" },
  { href: "/top10", key: "site.nav.top10" },
  { href: "/places", key: "site.nav.landmarks" },
  { href: "/cuisine", key: "site.nav.dishes" },
  { href: "/hotels", key: "site.nav.hotels" },
  { href: "/people", key: "site.nav.people" },
  { href: "/central-asia", key: "site.nav.centralAsia" },
];

function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}

export function useScrolled(threshold = 40) {
  return useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > threshold,
    () => false,
  );
}

/** A compact pill that shows a short label but uses a native <select> for access. */
function PillSelect<T extends string>({
  label,
  icon,
  value,
  display,
  options,
  onChange,
  glass,
}: {
  label: string;
  icon: React.ReactNode;
  value: T;
  display: string;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  glass: boolean;
}) {
  return (
    <div
      className={cx(
        "relative flex h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-bold focus-within:ring-3 focus-within:ring-sky",
        glass ? "border-white/40 bg-white/10 text-white backdrop-blur" : "border-line bg-surface text-ink",
      )}
    >
      <span aria-hidden="true" className={glass ? "text-white/80" : "text-muted"}>
        {icon}
      </span>
      <span aria-hidden="true">{display}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="absolute inset-0 cursor-pointer appearance-none text-fg opacity-0"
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
  const pathname = usePathname();
  const scrolled = useScrolled();
  const nextTheme = theme === "dark" ? "light" : "dark";
  // Over the home hero the header is transparent until the user scrolls.
  const glass = pathname === "/" && !scrolled;

  return (
    <header
      className={cx(
        "fixed inset-x-0 top-0 z-[1100] transition-colors duration-300",
        glass ? "bg-gradient-to-b from-black/55 to-transparent" : "border-b border-line/70 bg-bg/90 shadow-sm backdrop-blur-md",
      )}
    >
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-lg focus:bg-gold focus:px-3 focus:py-2 focus:text-gold-ink"
      >
        {t("common.skipToContent")}
      </a>
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-3 md:h-20 md:px-8">
        <Link href="/" aria-label={t("nav.home")} className="flex shrink-0 items-center rounded-xl">
          <span className="flex h-11 items-center rounded-xl bg-white/95 px-2 md:h-14 md:px-3">
            <Image src="/logo-wide.png" alt="Safaro" width={1400} height={467} priority className="h-9 w-auto md:h-11" />
          </span>
        </Link>

        <nav aria-label={t("site.nav.label")} className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {SITE_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cx(
                    "rounded-full px-2.5 py-2 text-sm font-bold whitespace-nowrap transition-colors 2xl:px-3.5 2xl:text-[15px]",
                    glass ? "text-white hover:bg-white/15" : "text-ink hover:bg-surface-2",
                  )}
                >
                  {t(l.key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5 md:gap-2">
          <PillSelect<Locale>
            glass={glass}
            label={t("header.language")}
            icon={<Globe size={16} />}
            value={locale}
            display={locale.toUpperCase()}
            options={LOCALES.map((l) => ({ value: l, label: LANGUAGE_NAMES[l] }))}
            onChange={setLocale}
          />
          <PillSelect<Currency>
            glass={glass}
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
            className={cx(
              "flex size-11 items-center justify-center rounded-full border",
              glass ? "border-white/40 bg-white/10 text-white backdrop-blur hover:bg-white/20" : "border-line bg-surface text-ink hover:bg-surface-2",
            )}
          >
            {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
          <Link
            href="/plan"
            className="ml-1 hidden h-11 items-center gap-2 rounded-full bg-gold px-5 text-[15px] font-extrabold text-gold-ink shadow-lg shadow-black/10 hover:bg-gold-hover md:inline-flex"
          >
            <Route size={18} aria-hidden="true" />
            {t("site.planMyTrip")}
          </Link>
        </div>
      </div>
    </header>
  );
}
