"use client";

import Image from "next/image";
import Link from "next/link";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { RateInfo } from "./RateInfo";
import { SITE_LINKS } from "./Header";

const TOOL_LINKS: { href: string; key: MessageKey }[] = [
  { href: "/plan", key: "nav.plan" },
  { href: "/map", key: "nav.map" },
  { href: "/translate", key: "nav.translate" },
  { href: "/food", key: "nav.food" },
  { href: "/stay", key: "nav.stay" },
];

export function SiteFooter() {
  const { t } = useI18n();
  const year = 2026;
  return (
    <footer className="mt-0 bg-[#001a34] pb-[calc(8rem+env(safe-area-inset-bottom))] text-white/80 md:pb-0">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-6 py-14 md:grid-cols-2 md:px-8 lg:px-24 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <span className="inline-flex rounded-2xl bg-white px-3 py-2">
            <Image src="/logo-wide.png" alt="Safaro" width={1400} height={467} className="h-12 w-auto" />
          </span>
          <p className="mt-4 max-w-sm text-lg font-bold text-white">{t("site.footer.slogan")}</p>
          <p className="mt-2 max-w-sm text-sm">{t("site.footer.about")}</p>
        </div>
        <FooterCol title={t("site.footer.explore")} links={SITE_LINKS.map((l) => ({ href: l.href, label: t(l.key) }))} />
        <FooterCol title={t("site.footer.tools")} links={TOOL_LINKS.map((l) => ({ href: l.href, label: t(l.key) }))} />
        <div>
          <h2 className="mb-3 text-sm font-extrabold tracking-wider text-white uppercase">{t("links.title")}</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <a className="hover:text-gold" href="https://go.yandex.com" target="_blank" rel="noopener noreferrer">
                Yandex Go — {t("links.taxiDesc")}
              </a>
            </li>
            <li>
              <a className="hover:text-gold" href="https://www.aviasales.uz" target="_blank" rel="noopener noreferrer">
                Aviasales — {t("links.flightsDesc")}
              </a>
            </li>
            <li>
              <Link className="hover:text-gold" href="/credits">
                {t("site.credits.title")}
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-6 py-5 text-xs md:flex-row md:items-center md:justify-between md:px-8 lg:px-24">
          <p>
            © {year} Safaro · {t("footer.disclaimer")}
          </p>
          <p>
            <RateInfo />
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-extrabold tracking-wider text-white uppercase">{title}</h2>
      <ul className="space-y-2 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link className="hover:text-gold" href={l.href}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
