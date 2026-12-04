"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { CalendarDays, Check, Clock, Lightbulb, Map as MapIcon, Route, TrainFront } from "lucide-react";
import { DEFAULT_GUIDE } from "@/data/guides";
import { ACTIVITY_IDS, type ActivityId, type Region } from "@/data/guide.types";
import { useI18n } from "@/lib/i18n";
import { cx } from "@/components/ui";
import { ExploreContainer, ExploreHero } from "@/components/explore/ExploreShell";
import { SectionHeader } from "@/components/home/Sections";
import { ACTIVITY_ICONS, ActivityPicker, useActivityLabel, useSeasonLabel } from "./activities";

const RegionsMap = dynamic(() => import("./RegionsMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-surface-2" />,
});

function isActivity(v: string | null): v is ActivityId {
  return !!v && (ACTIVITY_IDS as readonly string[]).includes(v);
}

/** Regions that fit an activity, strongest match first. */
export function rankRegions(regions: Region[], activity: ActivityId | null) {
  if (!activity) return regions;
  return regions
    .filter((r) => r.activities.includes(activity))
    .sort((a, b) => a.activities.indexOf(activity) - b.activities.indexOf(activity));
}

function RegionCard({ region, n, selected }: { region: Region; n: number; selected: boolean }) {
  const { t, l } = useI18n();
  const activity = useActivityLabel();
  const season = useSeasonLabel();
  return (
    <article
      id={`region-${region.id}`}
      className={cx(
        "scroll-mt-28 overflow-hidden rounded-3xl border bg-surface shadow-card transition-colors",
        selected ? "border-gold ring-2 ring-gold/40" : "border-line",
      )}
    >
      <div className="relative aspect-[16/8]">
        <Image src={region.image} alt={l(region.name)} fill sizes="(min-width:1280px) 50vw, 100vw" className="object-cover" />
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <span className="absolute top-4 left-4 flex size-10 items-center justify-center rounded-full border-2 border-white bg-brand text-base font-extrabold text-white">
          {n}
        </span>
        <div className="absolute inset-x-5 bottom-4 text-white">
          <h3 className="text-3xl font-extrabold tracking-tight">{l(region.name)}</h3>
          <p className="text-base font-semibold text-gold">{l(region.tagline)}</p>
        </div>
      </div>
      <div className="p-5 md:p-6">
        <div className="flex flex-wrap gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 font-bold text-ink">
            <Clock size={15} aria-hidden="true" /> {t("guide.days", { n: region.days })}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-3 py-1.5 font-bold text-ink">
            <CalendarDays size={15} aria-hidden="true" /> {t("guide.bestTime")}: {region.bestSeasons.map(season).join(", ")}
          </span>
        </div>
        <p className="mt-4 text-[15px] leading-relaxed text-ink/90">{l(region.summary)}</p>

        <ul className="mt-4 flex flex-wrap gap-2" aria-label={t("guide.goodFor")}>
          {region.activities.map((a) => {
            const Icon = ACTIVITY_ICONS[a];
            return (
              <li key={a} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1 text-xs font-bold text-sky-ink">
                <Icon size={14} aria-hidden="true" /> {activity(a)}
              </li>
            );
          })}
        </ul>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <div>
            <h4 className="text-sm font-extrabold tracking-wide text-ink uppercase">{t("guide.mustSee")}</h4>
            <ul className="mt-2 space-y-1.5">
              {region.highlights.map((h, i) => (
                <li key={i} className="flex gap-2 text-sm text-ink/90">
                  <Check size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" /> {l(h)}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <div>
              <h4 className="inline-flex items-center gap-1.5 text-sm font-extrabold tracking-wide text-ink uppercase">
                <TrainFront size={16} aria-hidden="true" /> {t("guide.gettingThere")}
              </h4>
              <p className="mt-1.5 text-sm text-muted">{l(region.gettingThere)}</p>
            </div>
            {region.tips.length > 0 && (
              <div className="rounded-2xl bg-gold-soft/70 p-3 dark:bg-surface-2">
                <h4 className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink">
                  <Lightbulb size={16} className="text-gold" aria-hidden="true" /> {t("guide.tip")}
                </h4>
                {region.tips.map((tip, i) => (
                  <p key={i} className="mt-1 text-sm text-ink/85">
                    {l(tip)}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        {region.cityId && (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-4">
            <Link
              href={`/plan?city=${region.cityId}&days=${parseInt(region.days, 10) || 2}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-gold px-5 text-sm font-extrabold text-gold-ink hover:bg-gold-hover"
            >
              <Route size={17} aria-hidden="true" /> {t("guide.planHere")}
            </Link>
            <Link
              href={`/map?city=${region.cityId}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-5 text-sm font-extrabold text-ink hover:bg-surface-2"
            >
              <MapIcon size={17} aria-hidden="true" /> {t("guide.sightsOnMap")}
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}

/** Region × activity matrix: answers "where should I go for X?" at a glance. */
function GlanceTable({ regions, onPick }: { regions: Region[]; onPick: (id: string) => void }) {
  const { t, l } = useI18n();
  const activity = useActivityLabel();
  return (
    <div className="overflow-x-auto rounded-3xl border border-line bg-surface shadow-card">
      <table className="w-full min-w-[900px] text-sm">
        <caption className="sr-only">{t("guide.glanceTitle")}</caption>
        <thead>
          <tr className="border-b border-line bg-surface-2">
            <th scope="col" className="p-3 text-left font-extrabold text-ink">
              {t("guide.region")}
            </th>
            {ACTIVITY_IDS.map((a) => {
              const Icon = ACTIVITY_ICONS[a];
              return (
                <th key={a} scope="col" className="p-2 text-center text-xs font-bold text-muted">
                  <Icon size={18} className="mx-auto mb-1 text-sky-ink" aria-hidden="true" />
                  {activity(a)}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {regions.map((r, i) => (
            <tr key={r.id} className="border-b border-line last:border-0 hover:bg-surface-2/60">
              <th scope="row" className="p-3 text-left">
                <button type="button" onClick={() => onPick(r.id)} className="font-extrabold text-ink hover:text-sky-ink">
                  <span className="mr-2 inline-flex size-6 items-center justify-center rounded-full bg-brand text-xs text-white">{i + 1}</span>
                  {l(r.name)}
                </button>
              </th>
              {ACTIVITY_IDS.map((a) => {
                const rank = r.activities.indexOf(a);
                return (
                  <td key={a} className="p-2 text-center">
                    {rank === -1 ? (
                      <span className="sr-only">—</span>
                    ) : (
                      <span
                        className={cx("mx-auto block rounded-full", rank < 2 ? "size-4 bg-gold" : "size-3 bg-sky")}
                        role="img"
                        aria-label={rank < 2 ? t("guide.excellent") : t("guide.good")}
                      />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="flex flex-wrap items-center gap-4 border-t border-line px-4 py-3 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-4 rounded-full bg-gold" aria-hidden="true" /> {t("guide.excellent")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-sky" aria-hidden="true" /> {t("guide.good")}
        </span>
      </p>
    </div>
  );
}

export function RegionsView() {
  const { t, l, locale } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("activity");
  const activity = isActivity(raw) ? raw : null;
  const [selected, setSelected] = useState<string | null>(null);
  const guide = DEFAULT_GUIDE;
  const activityLabel = useActivityLabel();

  const ranked = useMemo(() => rankRegions(guide.regions, activity), [guide, activity]);
  const matching = useMemo(() => (activity ? new Set(ranked.map((r) => r.id)) : null), [activity, ranked]);
  const numberOf = (id: string) => guide.regions.findIndex((r) => r.id === id) + 1;

  const setActivity = (a: ActivityId | null) => {
    router.replace(a ? `/regions?activity=${a}` : "/regions", { scroll: false });
    setSelected(null);
  };
  const pick = (id: string) => {
    setSelected(id);
    document.getElementById(`region-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <ExploreHero image="/images/hero-khiva.jpg" kicker={l(guide.name)} title={t("guide.title")} subtitle={l(guide.intro)} />

      <div className="sticky top-16 z-[900] border-b border-line bg-bg/95 backdrop-blur md:top-20">
        <div className="mx-auto w-full max-w-[1440px] px-6 py-4 md:px-8 lg:px-24">
          <p className="mb-3 text-sm font-extrabold text-ink">{t("guide.pickActivity")}</p>
          <ActivityPicker value={activity} onChange={setActivity} />
        </div>
      </div>

      <ExploreContainer className="md:py-10">
        <p role="status" className="mb-6 text-lg font-bold text-ink">
          {activity
            ? t("guide.resultsFor", { n: ranked.length, activity: activityLabel(activity) })
            : t("guide.allRegions", { n: guide.regions.length })}
        </p>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.8fr)]">
          <ol className="space-y-8">
            {ranked.map((r) => (
              <li key={r.id}>
                <RegionCard region={r} n={numberOf(r.id)} selected={selected === r.id} />
              </li>
            ))}
          </ol>
          <div className="hidden lg:block">
            <div className="sticky top-[13.5rem] h-[calc(100dvh-15rem)] min-h-[420px] overflow-hidden rounded-3xl border border-line shadow-card">
              <RegionsMap regions={guide.regions} matching={matching} selected={selected} onSelect={pick} locale={locale} />
            </div>
          </div>
        </div>
      </ExploreContainer>

      <div className="bg-surface-2/50">
        <ExploreContainer>
          <SectionHeader id="glance" kicker={t("guide.glanceKicker")} title={t("guide.glanceTitle")} subtitle={t("guide.glanceSubtitle")} />
          <GlanceTable regions={guide.regions} onPick={pick} />
        </ExploreContainer>
      </div>
    </>
  );
}
