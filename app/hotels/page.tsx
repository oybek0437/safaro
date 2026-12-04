"use client";

import { useMemo, useState } from "react";
import { BedDouble, MapPin, Star } from "lucide-react";
import { getCity } from "@/data/cities";
import { HOTELS } from "@/data/hotels";
import { PLACE_PHOTOS } from "@/data/credits/places";
import type { CityId } from "@/data/types";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { imageSrc } from "@/lib/images";
import { mapsSearchUrl } from "@/components/ui";
import { CityFilter, ExploreContainer, ExploreHero, PhotoOrPattern } from "@/components/explore/ExploreShell";

/** Rotate through the city's sight photos so neighbouring cards differ. */
function cityPhoto(cityId: CityId, n: number) {
  const photos = getCity(cityId)
    .places.map((p) => PLACE_PHOTOS[p.id]?.src)
    .filter((x): x is string => !!x);
  return photos.length ? photos[n % photos.length] : undefined;
}

/** Index of each hotel among hotels of the same city. */
const CITY_INDEX = (() => {
  const seen: Partial<Record<CityId, number>> = {};
  return Object.fromEntries(
    HOTELS.map((h) => {
      const n = seen[h.cityId] ?? 0;
      seen[h.cityId] = n + 1;
      return [h.id, n];
    }),
  ) as Record<string, number>;
})();

export default function HotelsPage() {
  const { t, l } = useI18n();
  const [city, setCity] = useState<CityId | "all">("all");
  const list = useMemo(() => HOTELS.filter((h) => city === "all" || h.cityId === city), [city]);
  const counts = useMemo(() => {
    const c: Partial<Record<CityId | "all", number>> = { all: HOTELS.length };
    for (const h of HOTELS) c[h.cityId] = (c[h.cityId] ?? 0) + 1;
    return c;
  }, []);

  return (
    <>
      <ExploreHero image={imageSrc("hero-tashkent-city")} kicker={t("explore.hotels.kicker")} title={t("explore.hotels.title")} subtitle={t("explore.hotels.subtitle")} />
      <ExploreContainer>
        <CityFilter value={city} onChange={setCity} counts={counts} />
        <ul className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((h) => (
            <li key={h.id}>
              <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
                <div className="relative">
                  <PhotoOrPattern src={cityPhoto(h.cityId, CITY_INDEX[h.id] ?? 0)} alt="" sizes="(min-width:1280px) 33vw, (min-width:640px) 50vw, 100vw" className="aspect-[16/9]" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full bg-gold px-3 py-1 text-xs font-extrabold text-gold-ink">
                    {t(`explore.hotels.kinds.${h.kind}` as MessageKey)}
                  </span>
                  <p className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 text-sm font-bold text-white">
                    <MapPin size={15} aria-hidden="true" /> {l(getCity(h.cityId).name)}
                  </p>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-xl font-extrabold text-ink">{h.name}</h2>
                    {h.stars && (
                      <span className="inline-flex shrink-0 items-center gap-0.5 text-gold" aria-label={t("explore.hotels.stars", { n: h.stars })}>
                        {Array.from({ length: h.stars }, (_, i) => (
                          <Star key={i} size={15} fill="currentColor" aria-hidden="true" />
                        ))}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-sky-ink">{l(h.area)}</p>
                  <p className="mt-2 flex-1 text-sm text-muted">{l(h.description)}</p>
                  <a
                    href={mapsSearchUrl(h.mapsQuery)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-10 w-fit items-center gap-1.5 rounded-2xl border border-line bg-surface px-3 text-sm font-bold text-ink hover:bg-surface-2"
                  >
                    <MapPin size={16} aria-hidden="true" /> {t("common.viewOnMap")}
                    <span className="sr-only">({t("common.opensNewTab")})</span>
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ul>
        <p className="mt-8 inline-flex items-center gap-2 text-sm text-muted">
          <BedDouble size={16} aria-hidden="true" /> {t("explore.hotels.note")}
        </p>
      </ExploreContainer>
    </>
  );
}
