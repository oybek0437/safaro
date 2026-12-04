"use client";

import Image from "next/image";
import Link from "next/link";
import { BedDouble, CarTaxiFront, ChevronRight, Languages, Map, Plane, Route, UtensilsCrossed } from "lucide-react";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { Card } from "@/components/ui";
import { ExternalLink } from "@/components/ExternalLink";

const SECTIONS: { href: string; title: MessageKey; desc: MessageKey; Icon: typeof Route }[] = [
  { href: "/plan", title: "nav.plan", desc: "home.planDesc", Icon: Route },
  { href: "/map", title: "nav.map", desc: "home.mapDesc", Icon: Map },
  { href: "/translate", title: "nav.translate", desc: "home.translateDesc", Icon: Languages },
  { href: "/food", title: "nav.food", desc: "home.foodDesc", Icon: UtensilsCrossed },
  { href: "/stay", title: "nav.stay", desc: "home.stayDesc", Icon: BedDouble },
];

export default function HomePage() {
  const { t } = useI18n();
  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[2rem] border border-line bg-surface shadow-card">
        <div className="flex flex-col items-center px-6 pt-6 pb-7 text-center">
          <div className="rounded-3xl bg-white p-1 dark:shadow-none">
            <Image
              src="/logo-square.png"
              alt="Safaro — Discover Central Asia"
              width={800}
              height={800}
              priority
              className="h-auto w-56 sm:w-64"
            />
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{t("home.title")}</h1>
          <p className="mt-2 max-w-md text-base text-muted">{t("home.subtitle")}</p>
          <Link
            href="/plan"
            className="mt-5 inline-flex min-h-14 items-center gap-2 rounded-2xl bg-gold px-7 text-base font-extrabold text-gold-ink hover:bg-gold-hover"
          >
            <Route size={20} aria-hidden="true" /> {t("home.cta")}
          </Link>
        </div>
      </section>

      <nav aria-label={t("nav.label")}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {SECTIONS.map(({ href, title, desc, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex min-h-20 items-center gap-4 rounded-3xl border border-line bg-surface p-4 shadow-card transition-colors hover:border-sky"
              >
                <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-sky-soft text-sky-ink">
                  <Icon size={24} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-extrabold text-ink">{t(title)}</span>
                  <span className="block text-sm text-muted">{t(desc)}</span>
                </span>
                <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <Card as="section" aria-labelledby="useful-links">
        <h2 id="useful-links" className="mb-3 text-lg font-extrabold text-ink">
          {t("links.title")}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <ExternalLink href="https://go.yandex.com" title={t("links.taxi")} desc={t("links.taxiDesc")} icon={<CarTaxiFront size={22} />} />
          <ExternalLink href="https://www.aviasales.uz" title={t("links.flights")} desc={t("links.flightsDesc")} icon={<Plane size={22} />} />
        </div>
      </Card>
    </div>
  );
}
