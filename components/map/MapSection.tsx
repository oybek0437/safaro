"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Headphones, Map as MapIcon, MapPin, Route } from "lucide-react";
import { CITIES, getCity, isCityId } from "@/data/cities";
import type { CityId, Place } from "@/data/types";
import { useI18n } from "@/lib/i18n";
import { useCurrency } from "@/lib/currency";
import { AudioGuideDialog, type AudioSource } from "@/components/AudioGuide";
import { Button, Card, PageTitle, Skeleton, cx, mapsSearchUrl } from "@/components/ui";

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-none" />,
});

export function MapSection() {
  const { t, l, locale } = useI18n();
  const { format } = useCurrency();
  const router = useRouter();
  const params = useSearchParams();
  const [cityId, setCityId] = useState<CityId | null>(() => {
    const c = params.get("city");
    return isCityId(c) ? c : null;
  });
  const [placeId, setPlaceId] = useState<string | null>(null);
  const [audio, setAudio] = useState<AudioSource | null>(null);
  const city = cityId ? getCity(cityId) : null;

  const selectCity = (id: CityId) => {
    setCityId(id);
    setPlaceId(null);
  };

  const price = (p: Place) =>
    p.price.foreign === 0 && p.price.local === 0
      ? t("common.free")
      : t("map.priceBoth", { foreign: format(p.price.foreign), local: format(p.price.local) });

  return (
    <div className="space-y-4">
      <PageTitle title={t("map.title")} subtitle={t("map.subtitle")} icon={<MapIcon size={22} />} />

      <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1.5fr)_minmax(360px,1fr)] lg:items-start lg:gap-8 lg:space-y-0">
        <div className="relative z-0 h-[52dvh] min-h-80 overflow-hidden rounded-3xl border border-line shadow-card lg:sticky lg:top-28 lg:h-[calc(100dvh-9rem)]">
          <LeafletMap
            city={city}
            selectedPlaceId={placeId}
            onSelectCity={selectCity}
            onSelectPlace={(id) => {
              setPlaceId(id);
              requestAnimationFrame(() =>
                document.getElementById(`place-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }),
              );
            }}
            locale={locale}
            labels={{ cityMarker: t("map.cityMarker"), placeMarker: t("map.placeMarker") }}
          />
        </div>

        <div className="space-y-4">
          <div role="group" aria-label={t("map.chooseCity")} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
            {CITIES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={cityId === c.id}
                onClick={() => selectCity(c.id)}
                className={cx(
                  "min-h-11 shrink-0 rounded-full border px-4 text-sm font-bold",
                  cityId === c.id ? "border-brand bg-brand text-brand-fg" : "border-line bg-surface text-ink hover:bg-surface-2",
                )}
              >
                {l(c.name)}
              </button>
            ))}
          </div>

          {!city && <p className="rounded-2xl bg-sky-soft p-4 text-sm font-semibold text-sky-ink">{t("map.hint")}</p>}

          {city && (
            <section aria-labelledby="city-title" className="space-y-3">
              <Card className="space-y-3">
                <h2 id="city-title" className="text-xl font-extrabold text-ink">
                  {l(city.name)}
                </h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Button size="lg" onClick={() => router.push(`/plan?city=${city.id}`)}>
                    <Route size={20} aria-hidden="true" /> {t("map.planCity")}
                  </Button>
                  <a
                    href={mapsSearchUrl(`${city.name.en}, Uzbekistan`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-line bg-surface px-6 font-bold text-ink hover:bg-surface-2"
                  >
                    <MapPin size={20} aria-hidden="true" /> {t("map.openGoogle")}
                  </a>
                </div>
              </Card>

              <ul className="space-y-3">
                {city.places.map((p) => (
                  <li key={p.id}>
                    <Card
                      as="article"
                      id={`place-${p.id}`}
                      className={cx("transition-colors", placeId === p.id && "border-gold ring-2 ring-gold/40")}
                      aria-current={placeId === p.id ? "true" : undefined}
                    >
                      <button
                        type="button"
                        onClick={() => setPlaceId(p.id)}
                        className="w-full rounded-xl text-left"
                        aria-label={t("map.showOnMap", { name: l(p.name) })}
                      >
                        <h3 className="text-lg font-extrabold text-ink">{l(p.name)}</h3>
                        <p className="mt-1 text-sm text-muted">{l(p.description)}</p>
                      </button>
                      <p className="mt-2 text-sm">
                        <span className="font-bold text-ink">{t("map.entry")}: </span>
                        {price(p)}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button size="sm" onClick={() => setAudio({ placeId: p.id, title: p.name })}>
                          <Headphones size={16} aria-hidden="true" /> {t("map.audio")}
                        </Button>
                        <a
                          href={mapsSearchUrl(`${p.lat},${p.lng}`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl border border-line bg-surface px-3 text-sm font-bold text-ink hover:bg-surface-2"
                        >
                          <MapPin size={16} aria-hidden="true" /> {t("map.openGoogle")}
                        </a>
                      </div>
                    </Card>
                  </li>
                ))}
              </ul>
            </section>
          )}

        </div>
      </div>

      <AudioGuideDialog source={audio} initialLang={locale} onClose={() => setAudio(null)} />
    </div>
  );
}
