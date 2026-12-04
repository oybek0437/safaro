"use client";

import { useEffect, useState } from "react";
import { BedDouble, Coffee, Home, Hotel, MapPin, UtensilsCrossed } from "lucide-react";
import { CITIES } from "@/data/cities";
import type { CityId, FoodType, StayType, Tier } from "@/data/types";
import { ai, getFoodPlaces, getStayPlaces, type Recommendation } from "@/lib/ai";
import { useI18n } from "@/lib/i18n";
import { useCurrency } from "@/lib/currency";
import { Card, CardListSkeleton, ErrorBox, MockBadge, PageTitle, Segmented, SelectField, mapsSearchUrl } from "./ui";

type Kind = "food" | "stay";

export function Recommendations({ kind }: { kind: Kind }) {
  const { t, l, locale } = useI18n();
  const { format } = useCurrency();
  const [cityId, setCityId] = useState<CityId>("samarkand");
  const [tier, setTier] = useState<Tier>("economy");
  const [foodType, setFoodType] = useState<FoodType>("restaurant");
  const [stayType, setStayType] = useState<StayType>("guesthouse");
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; items?: Recommendation[]; error?: boolean } | null>(null);

  const type = kind === "food" ? foodType : stayType;
  const key = `${kind}:${cityId}:${tier}:${type}:${attempt}`;

  useEffect(() => {
    let cancelled = false;
    const p =
      kind === "food"
        ? getFoodPlaces({ cityId, tier, type: type as FoodType, locale })
        : getStayPlaces({ cityId, tier, type: type as StayType, locale });
    p.then((items) => !cancelled && setResult({ key, items })).catch(
      () => !cancelled && setResult({ key, error: true }),
    );
    return () => {
      cancelled = true;
    };
    // locale is passed for a real AI; the mock returns all languages anyway
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const loading = result?.key !== key;
  const ns = kind === "food" ? "food" : "stay";

  return (
    <div className="space-y-4">
      <PageTitle
        title={t(`${ns}.title`)}
        subtitle={t(`${ns}.subtitle`)}
        icon={kind === "food" ? <UtensilsCrossed size={22} /> : <BedDouble size={22} />}
      />

      <div className="space-y-4 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:space-y-0">
      <Card className="space-y-4 lg:sticky lg:top-28">
        <SelectField<CityId>
          id={`${kind}-city`}
          label={t("plan.city")}
          value={cityId}
          onChange={setCityId}
          options={CITIES.map((c) => ({ value: c.id, label: l(c.name) }))}
        />
        <Segmented<Tier>
          name={`${kind}-tier`}
          label={t("common.level")}
          value={tier}
          onChange={setTier}
          options={[
            { value: "economy", label: t("plan.tiers.economy") },
            { value: "premium", label: t("plan.tiers.premium") },
          ]}
        />
        {kind === "food" ? (
          <Segmented<FoodType>
            name="food-type"
            label={t("common.type")}
            value={foodType}
            onChange={setFoodType}
            options={[
              { value: "restaurant", label: t("food.restaurant"), icon: <UtensilsCrossed size={16} aria-hidden="true" /> },
              { value: "cafe", label: t("food.cafe"), icon: <Coffee size={16} aria-hidden="true" /> },
            ]}
          />
        ) : (
          <Segmented<StayType>
            name="stay-type"
            label={t("common.type")}
            value={stayType}
            onChange={setStayType}
            options={[
              { value: "hotel", label: t("stay.hotel"), icon: <Hotel size={16} aria-hidden="true" /> },
              { value: "guesthouse", label: t("stay.guesthouse"), icon: <Home size={16} aria-hidden="true" /> },
            ]}
          />
        )}
      </Card>

      <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold text-ink">{t(`${ns}.results`)}</h2>
        {ai.isMock && <MockBadge text={t("common.sampleData")} />}
      </div>

      <div aria-busy={loading}>
        <p role="status" className="sr-only">
          {loading ? t("common.loading") : result?.items ? t("common.resultsCount", { n: result.items.length }) : ""}
        </p>
        {loading && <CardListSkeleton count={5} />}
        {!loading && result?.error && <ErrorBox message={t("errors.list")} onRetry={() => setAttempt((a) => a + 1)} />}
        {!loading && result?.items && (
          <ol className="grid gap-3 xl:grid-cols-2">
            {result.items.map((r, i) => (
              <li key={r.id}>
                <Card as="article" className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sky-soft text-base font-extrabold text-sky-ink"
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold leading-snug text-ink">{l(r.name)}</h3>
                    <p className="mt-1 text-sm text-muted">{l(r.description)}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-gold-soft px-3 py-1.5 text-sm font-extrabold text-ink">
                        {t(kind === "food" ? "food.perPerson" : "stay.perNight", { price: format(r.priceUSD) })}
                      </span>
                      <a
                        href={mapsSearchUrl(r.mapsQuery)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-2xl border border-line bg-surface px-3 text-sm font-bold text-ink hover:bg-surface-2"
                      >
                        <MapPin size={16} aria-hidden="true" /> {t("common.viewOnMap")}
                        <span className="sr-only">({t("common.opensNewTab")})</span>
                      </a>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        )}
      </div>
      </div>
      </div>
    </div>
  );
}
