"use client";

import { useMemo, useState } from "react";
import { ChefHat, MapPin, Store, Utensils } from "lucide-react";
import { getCity } from "@/data/cities";
import { DISHES_ALL, RESTAURANTS, STREET_FOOD } from "@/data/cuisine";
import type { CityId } from "@/data/types";
import { useI18n } from "@/lib/i18n";
import { imageSrc } from "@/lib/images";
import { mapsSearchUrl } from "@/components/ui";
import { SectionHeader } from "@/components/home/Sections";
import { CityFilter, ExploreContainer, ExploreHero, PhotoOrPattern } from "@/components/explore/ExploreShell";

function countByCity<T extends { cityId: CityId }>(list: T[]) {
  const counts: Partial<Record<CityId | "all", number>> = { all: list.length };
  for (const x of list) counts[x.cityId] = (counts[x.cityId] ?? 0) + 1;
  return counts;
}

function MapsLink({ query, label }: { query: string; label: string }) {
  const { t } = useI18n();
  return (
    <a
      href={mapsSearchUrl(query)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl border border-line bg-surface px-3 text-sm font-bold text-ink hover:bg-surface-2"
    >
      <MapPin size={16} aria-hidden="true" /> {label}
      <span className="sr-only">({t("common.opensNewTab")})</span>
    </a>
  );
}

export default function CuisinePage() {
  const { t, l } = useI18n();
  const [streetCity, setStreetCity] = useState<CityId | "all">("all");
  const [restCity, setRestCity] = useState<CityId | "all">("all");
  const street = useMemo(() => STREET_FOOD.filter((s) => streetCity === "all" || s.cityId === streetCity), [streetCity]);
  const rest = useMemo(() => RESTAURANTS.filter((r) => restCity === "all" || r.cityId === restCity), [restCity]);

  return (
    <>
      <ExploreHero image={imageSrc("food-plov-center")} kicker={t("site.dishes.kicker")} title={t("explore.cuisine.title")} subtitle={t("explore.cuisine.subtitle")} />

      <ExploreContainer>
        <section aria-labelledby="all-dishes">
          <SectionHeader id="all-dishes" kicker={t("site.dishes.kicker")} title={t("explore.cuisine.dishesTitle")} subtitle={t("explore.cuisine.dishesSubtitle")} />
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {DISHES_ALL.map((d) => (
              <li key={d.id}>
                <article className="group h-full overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
                  <PhotoOrPattern src={d.image} alt={l(d.name)} sizes="(min-width:1280px) 25vw, (min-width:640px) 50vw, 100vw" className="aspect-[4/3]" />
                  <div className="p-5">
                    <p className="text-xs font-bold text-sky-ink">{l(d.region)}</p>
                    <h3 className="mt-1 text-xl font-extrabold text-ink">{l(d.name)}</h3>
                    <p className="mt-1.5 text-sm text-muted">{l(d.description)}</p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      </ExploreContainer>

      <div className="bg-gold-soft/60 dark:bg-surface">
        <ExploreContainer>
          <section aria-labelledby="street-food" id="street-food" className="scroll-mt-24">
            <SectionHeader id="street-food" kicker={t("site.foodStreets.kicker")} title={t("explore.cuisine.streetTitle")} subtitle={t("explore.cuisine.streetSubtitle")} />
            <CityFilter value={streetCity} onChange={setStreetCity} counts={countByCity(STREET_FOOD)} />
            <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {street.map((s) => (
                <li key={s.id} className="flex flex-col rounded-3xl border border-line bg-surface p-5 shadow-card">
                  <p className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-ink">
                    <Store size={14} aria-hidden="true" /> {l(getCity(s.cityId).name)}
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-ink">{l(s.name)}</h3>
                  <p className="mt-1.5 flex-1 text-sm text-muted">{l(s.description)}</p>
                  <div className="mt-4">
                    <MapsLink query={s.mapsQuery} label={t("common.viewOnMap")} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </ExploreContainer>
      </div>

      <ExploreContainer>
        <section aria-labelledby="restaurants" id="restaurants" className="scroll-mt-24">
          <SectionHeader id="restaurants" kicker={t("explore.cuisine.restKicker")} title={t("explore.cuisine.restTitle")} subtitle={t("explore.cuisine.restSubtitle")} />
          <CityFilter value={restCity} onChange={setRestCity} counts={countByCity(RESTAURANTS)} />
          <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {rest.map((r) => (
              <li key={r.id} className="flex flex-col rounded-3xl border border-line bg-surface p-5 shadow-card">
                <div className="flex items-start gap-3">
                  <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-brand-fg">
                    <ChefHat size={22} />
                  </span>
                  <div>
                    <h3 className="text-lg font-extrabold text-ink">{r.name}</h3>
                    <p className="text-xs font-bold text-sky-ink">
                      {l(getCity(r.cityId).name)} · {l(r.area)}
                    </p>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-sm text-muted">{l(r.description)}</p>
                <div className="mt-4">
                  <MapsLink query={r.mapsQuery} label={t("common.viewOnMap")} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 inline-flex items-center gap-2 text-sm text-muted">
            <Utensils size={16} aria-hidden="true" /> {t("explore.checkNote")}
          </p>
        </section>
      </ExploreContainer>
    </>
  );
}
