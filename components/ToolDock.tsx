"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BedDouble, Languages, Map, Route, UtensilsCrossed } from "lucide-react";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { cx } from "./ui";
import { useScrolled } from "./Header";

const ITEMS: { href: string; key: MessageKey; Icon: typeof Route; primary?: boolean }[] = [
  { href: "/plan", key: "site.planMyTrip", Icon: Route, primary: true },
  { href: "/map", key: "nav.map", Icon: Map },
  { href: "/translate", key: "nav.translate", Icon: Languages },
  { href: "/food", key: "nav.food", Icon: UtensilsCrossed },
  { href: "/stay", key: "nav.stay", Icon: BedDouble },
];

/** Small vertical dock at the right edge (desktop) with the travel tools. */
export function ToolDock() {
  const { t } = useI18n();
  const pathname = usePathname();
  const scrolled = useScrolled(400);
  // On the home hero the planner card already offers "Plan my trip".
  if (pathname === "/" && !scrolled) return null;
  return (
    <nav
      aria-label={t("site.tools.title")}
      className="fixed top-1/2 right-4 z-[1050] hidden -translate-y-1/2 flex-col gap-2 rounded-full border border-line bg-surface/90 p-2 shadow-card backdrop-blur md:flex"
    >
      {ITEMS.map(({ href, key, Icon, primary }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cx(
              "group relative flex size-12 items-center justify-center rounded-full transition-colors",
              primary ? "bg-gold text-gold-ink hover:bg-gold-hover" : active ? "bg-brand text-brand-fg" : "text-ink hover:bg-surface-2",
            )}
          >
            <Icon size={21} aria-hidden="true" />
            <span className="pointer-events-none absolute right-full mr-3 rounded-xl bg-[#001a34] px-3 py-1.5 text-sm font-bold whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
              {t(key)}
            </span>
            <span className="sr-only">{t(key)}</span>
          </Link>
        );
      })}
    </nav>
  );
}
