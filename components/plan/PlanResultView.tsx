"use client";

import { useState } from "react";
import { CheckCircle2, Copy, Headphones, Landmark, MapPin, Share2, Sparkles, TriangleAlert, Utensils } from "lucide-react";
import { getCity } from "@/data/cities";
import type { Tier } from "@/data/types";
import { COST_CATEGORIES, type PlanResult, type PlanStop } from "@/lib/ai";
import { useI18n } from "@/lib/i18n";
import { useCurrency } from "@/lib/currency";
import { planToText } from "@/lib/planText";
import { AudioGuideDialog, type AudioSource } from "@/components/AudioGuide";
import { Tabs } from "@/components/Tabs";
import { Button, Card, MockBadge, cx, mapsSearchUrl } from "@/components/ui";

const KIND_ICON = { place: Landmark, meal: Utensils, activity: Sparkles } as const;

const BAR_COLORS: Record<(typeof COST_CATEGORIES)[number], string> = {
  stay: "bg-brand",
  food: "bg-gold",
  transport: "bg-sky",
  tickets: "bg-[#7c5cff]",
  reserve: "bg-muted",
};

export function PlanResultView({ result }: { result: PlanResult }) {
  const { t, l } = useI18n();
  const { format } = useCurrency();
  const [tier, setTier] = useState<Tier>("economy");
  const [day, setDay] = useState(1);
  const [audio, setAudio] = useState<AudioSource | null>(null);
  const [copied, setCopied] = useState(false);

  const req = result.request;
  const city = getCity(req.cityId);
  const variant = result.variants[tier];
  const current = variant.days.find((d) => d.day === day) ?? variant.days[0];
  const diff = req.budgetUSD - variant.totalUSD;
  const fits = diff >= 0;
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(planToText(result, tier, t, l, format));
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const share = async () => {
    try {
      await navigator.share({
        title: `Safaro — ${l(city.name)}`,
        text: planToText(result, tier, t, l, format),
      });
    } catch {
      /* user cancelled */
    }
  };

  const openAudio = (s: PlanStop) =>
    setAudio(s.placeId ? { placeId: s.placeId, title: s.title } : { title: s.title, text: s.description });

  return (
    <section aria-labelledby="plan-result-title" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="plan-result-title" className="text-xl font-extrabold text-ink">
          {l(city.name)} · {t("plan.daysCount", { n: req.days })}
        </h2>
        {result.source === "mock" && <MockBadge text={t("plan.mockBadge")} />}
      </div>

      <Tabs<Tier>
        idPrefix="tier"
        label={t("plan.variant")}
        variant="big"
        value={tier}
        onChange={(v) => {
          setTier(v);
          setDay(1);
        }}
        items={[
          { value: "economy", label: `${t("plan.tiers.economy")} · ${format(result.variants.economy.totalUSD)}` },
          { value: "premium", label: `${t("plan.tiers.premium")} · ${format(result.variants.premium.totalUSD)}` },
        ]}
      />

      <div id="tier-panel" role="tabpanel" aria-labelledby={`tier-tab-${tier}`} className="space-y-4">
        <Card className="space-y-3">
          <Tabs<number>
            idPrefix="day"
            label={t("plan.daysLabel")}
            value={current.day}
            onChange={setDay}
            items={variant.days.map((d) => ({ value: d.day, label: t("plan.day", { n: d.day }) }))}
          />
          <ol id="day-panel" role="tabpanel" aria-labelledby={`day-tab-${current.day}`} className="relative space-y-3">
            {current.stops.map((s, i) => {
              const Icon = KIND_ICON[s.kind];
              return (
                <li key={`${current.day}-${i}`} className="flex gap-3 rounded-2xl border border-line bg-surface-2/60 p-3">
                  <div className="flex w-14 shrink-0 flex-col items-center gap-1.5">
                    <span className="rounded-lg bg-brand px-2 py-1 text-xs font-extrabold text-brand-fg tabular-nums">{s.time}</span>
                    <Icon size={18} className="text-sky-ink" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold leading-snug text-ink">{l(s.title)}</h3>
                    <p className="mt-0.5 text-sm text-muted">{l(s.description)}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-gold-soft px-2.5 py-1 text-xs font-extrabold text-ink">
                        {s.priceUSD > 0 ? format(s.priceUSD) : t("common.free")}
                      </span>
                      <Button size="sm" variant="secondary" onClick={() => openAudio(s)} aria-label={`${t("plan.listen")}: ${l(s.title)}`}>
                        <Headphones size={16} aria-hidden="true" /> {t("plan.listen")}
                      </Button>
                      {s.lat !== undefined && s.lng !== undefined && (
                        <a
                          href={mapsSearchUrl(`${s.lat},${s.lng}`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-1 rounded-2xl px-2 text-sm font-bold text-sky-ink hover:underline"
                        >
                          <MapPin size={16} aria-hidden="true" /> {t("common.openMap")}
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>

        <Card as="section" aria-labelledby="costs-title" className="space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h3 id="costs-title" className="text-lg font-extrabold text-ink">
              {t("plan.costs")}
            </h3>
            <span className="text-sm text-muted">{t("plan.nights", { n: variant.nights })}</span>
          </div>
          <ul className="space-y-3">
            {COST_CATEGORIES.map((c) => {
              const v = variant.costs[c];
              const pct = variant.totalUSD > 0 ? Math.round((v / variant.totalUSD) * 100) : 0;
              return (
                <li key={c}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-bold text-ink">{t(`plan.cost.${c}`)}</span>
                    <span className="font-extrabold tabular-nums">{format(v)}</span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={t(`plan.cost.${c}`)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                    aria-valuetext={`${pct}%`}
                    className="h-3 overflow-hidden rounded-full bg-surface-2"
                  >
                    <div className={cx("h-full rounded-full", BAR_COLORS[c])} style={{ width: `${Math.max(pct, 2)}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="flex items-baseline justify-between border-t border-line pt-3">
            <span className="font-extrabold text-ink">{t("plan.total")}</span>
            <span className="text-2xl font-extrabold text-ink tabular-nums">{format(variant.totalUSD)}</span>
          </div>
          <p
            role="status"
            className={cx(
              "flex items-start gap-2 rounded-2xl p-3 text-sm font-bold",
              fits ? "bg-ok-soft text-ok" : "bg-danger-soft text-danger",
            )}
          >
            {fits ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> : <TriangleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />}
            {fits
              ? t("plan.fits", { budget: format(req.budgetUSD), left: format(diff) })
              : t("plan.over", { budget: format(req.budgetUSD), over: format(-diff) })}
          </p>
        </Card>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button size="lg" variant="brand" onClick={copy}>
            <Copy size={18} aria-hidden="true" /> {copied ? t("plan.copied") : t("plan.copy")}
          </Button>
          {canShare && (
            <Button size="lg" variant="secondary" onClick={share}>
              <Share2 size={18} aria-hidden="true" /> {t("plan.share")}
            </Button>
          )}
        </div>
        <p className="text-center text-xs text-muted">{t("plan.savedNote")}</p>
        <span className="sr-only" aria-live="polite">
          {copied ? t("plan.copied") : ""}
        </span>
      </div>

      <AudioGuideDialog source={audio} initialLang={req.audioLang} onClose={() => setAudio(null)} />
    </section>
  );
}
