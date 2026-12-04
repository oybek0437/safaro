"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Headphones, Map as MapIcon, MapPin, Ticket } from "lucide-react";
import { CITIES } from "@/data/cities";
import type { CityId, Place } from "@/data/types";
import { PLACE_PHOTOS } from "@/data/credits/places";
import { useI18n } from "@/lib/i18n";
import { useCurrency } from "@/lib/currency";
import { imageSrc } from "@/lib/images";
import { AudioGuideDialog, type AudioSource } from "@/components/AudioGuide";
import { Button, mapsSearchUrl } from "@/components/ui";
import { CityFilter, ExploreContainer, ExploreHero, PhotoOrPattern } from "@/components/explore/ExploreShell";

export default function PlacesPage() {
  const { t, l, locale } = useI18n();
  const { format } = useCurrency();
  const [city, setCity] = useState<CityId | "all">("all");
  const [audio, setAudio] = useState<AudioSource | null>(null);

  const items = useMemo(
    () => CITIES.flatMap((c) => c.places.map((p) => ({ city: c, place: p }))).filter((x) => city === "all" || x.city.id === city),
    [city],
  );

  const price = (p: Place) =>
    p.price.foreign === 0 && p.price.local === 0
      ? t("common.free")
      : t("map.priceBoth", { foreign: format(p.price.foreign), local: format(p.price.local) });

  return (
    <>
      <ExploreHero
        image={imageSrc("hero-registan")}
        kicker={t("site.landmarks.kicker")}
        title={t("explore.places.title")}
        subtitle={t("explore.places.subtitle")}
      />
      <ExploreContainer>
        <CityFilter value={city} onChange={setCity} />
        <p className="mt-4 text-sm text-muted" role="status">
          {t("common.resultsCount", { n: items.length })}
        </p>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map(({ city: c, place: p }) => (
            <li key={p.id}>
              <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
                <PhotoOrPattern src={PLACE_PHOTOS[p.id]?.src} alt={l(p.name)} sizes="(min-width:1280px) 33vw, (min-width:640px) 50vw, 100vw" className="aspect-[4/3]" />
                <div className="flex flex-1 flex-col p-5">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-ink">
                    <MapPin size={14} aria-hidden="true" /> {l(c.name)}
                  </p>
                  <h2 className="mt-1 text-xl font-extrabold text-ink">{l(p.name)}</h2>
                  <p className="mt-1.5 flex-1 text-sm text-muted">{l(p.description)}</p>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-sm">
                    <Ticket size={16} className="text-gold" aria-hidden="true" />
                    <span className="font-bold text-ink">{t("map.entry")}:</span> {price(p)}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => setAudio({ placeId: p.id, title: p.name })}>
                      <Headphones size={16} aria-hidden="true" /> {t("map.audio")}
                    </Button>
                    <Link
                      href={`/map?city=${c.id}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl border border-line bg-surface px-3 text-sm font-bold text-ink hover:bg-surface-2"
                    >
                      <MapIcon size={16} aria-hidden="true" /> {t("nav.map")}
                    </Link>
                    <a
                      href={mapsSearchUrl(`${p.lat},${p.lng}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl px-2 text-sm font-bold text-sky-ink hover:underline"
                    >
                      Google Maps<span className="sr-only"> ({t("common.opensNewTab")})</span>
                    </a>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </ExploreContainer>
      <AudioGuideDialog source={audio} initialLang={locale} onClose={() => setAudio(null)} />
    </>
  );
}
