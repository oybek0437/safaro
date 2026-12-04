"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BedDouble, Languages, Map, Route, UtensilsCrossed } from "lucide-react";
import { useI18n, type MessageKey } from "@/lib/i18n";

const ITEMS: { href: string; key: MessageKey; Icon: typeof Route }[] = [
  { href: "/plan", key: "nav.plan", Icon: Route },
  { href: "/map", key: "nav.map", Icon: Map },
  { href: "/translate", key: "nav.translate", Icon: Languages },
  { href: "/food", key: "nav.food", Icon: UtensilsCrossed },
  { href: "/stay", key: "nav.stay", Icon: BedDouble },
];

export function BottomNav() {
  const pathname = usePathname();
  const { t } = useI18n();

  return (
    <nav
      aria-label={t("nav.label")}
      className="fixed inset-x-0 bottom-0 z-[1100] border-t md:hidden border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <ul className="mx-auto grid max-w-3xl grid-cols-5">
        {ITEMS.map(({ href, key, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`group flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold leading-tight min-[400px]:text-xs ${
                  active ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                <span
                  className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                    active ? "bg-gold text-gold-ink" : "group-hover:bg-surface-2"
                  }`}
                >
                  <Icon size={21} strokeWidth={active ? 2.4 : 2} aria-hidden="true" />
                </span>
                <span className="w-full truncate text-center">{t(key)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
