"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import { TOP10 } from "@/data/top10";
import { TOP10_IDS, type Top10Id } from "@/data/top10.types";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { cx, mapsSearchUrl } from "@/components/ui";
import { ExploreContainer, ExploreHero, PhotoOrPattern } from "@/components/explore/ExploreShell";
import { TOP10_COVERS, TOP10_ICONS } from "./meta";

function isTop10(v: string | null): v is Top10Id {
  return !!v && (TOP10_IDS as readonly string[]).includes(v);
}

export function Top10View() {
  const { t, l } = useI18n();
  const router = useRouter();
  const raw = useSearchParams().get("list");
  const active: Top10Id = isTop10(raw) ? raw : "activities";
  const list = TOP10.find((x) => x.id === active);

  return (
    <>
      <ExploreHero image={TOP10_COVERS[active]} kicker={t("top10.kicker")} title={t(`top10.lists.${active}.title` as MessageKey)} subtitle={t(`top10.lists.${active}.subtitle` as MessageKey)} />
      <ExploreContainer className="md:py-10">
        <div className="grid gap-8 lg:grid-cols-[300px_minmax(0,1fr)]">
          <nav aria-label={t("top10.kicker")} className="lg:sticky lg:top-28 lg:self-start">
            <ul className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
              {TOP10_IDS.map((id) => {
                const Icon = TOP10_ICONS[id];
                const on = id === active;
                return (
                  <li key={id} className="shrink-0">
                    <button
                      type="button"
                      aria-current={on ? "page" : undefined}
                      onClick={() => router.replace(`/top10?list=${id}`, { scroll: false })}
                      className={cx(
                        "flex min-h-12 w-full items-center gap-3 rounded-2xl border px-4 text-left text-[15px] font-bold transition-colors",
                        on ? "border-brand bg-brand text-brand-fg" : "border-line bg-surface text-ink hover:border-gold",
                      )}
                    >
                      <Icon size={20} aria-hidden="true" className={on ? "text-gold" : "text-sky-ink"} />
                      {t(`top10.lists.${id}.short` as MessageKey)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <ol className="space-y-5">
            {list?.items.map((item, i) => (
              <li key={item.id}>
                <article className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-card sm:flex-row">
                  {item.image ? (
                    <div className="relative sm:w-72 sm:shrink-0">
                      <PhotoOrPattern src={item.image} alt={l(item.title)} sizes="(min-width:640px) 288px, 100vw" className="aspect-[16/10] h-full sm:aspect-auto sm:min-h-48" />
                      <span className="absolute top-3 left-3 flex size-12 items-center justify-center rounded-2xl bg-gold text-2xl font-extrabold text-gold-ink shadow-lg">
                        {i + 1}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 px-5 pt-5 sm:w-28 sm:shrink-0 sm:justify-center sm:bg-brand sm:p-0">
                      <span className="flex size-12 items-center justify-center rounded-2xl bg-gold text-2xl font-extrabold text-gold-ink shadow-lg sm:size-16 sm:text-3xl">
                        {i + 1}
                      </span>
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-ink">
                      <MapPin size={14} aria-hidden="true" /> {l(item.where)}
                    </p>
                    <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">{l(item.title)}</h2>
                    <p className="mt-2 flex-1 text-[15px] text-muted">{l(item.description)}</p>
                    {(item.href || item.mapsQuery) && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        {item.href && (
                          <Link href={item.href} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-sm font-bold text-brand-fg hover:opacity-90">
                            {t("top10.more")} <ArrowRight size={16} aria-hidden="true" />
                          </Link>
                        )}
                        {item.mapsQuery && (
                          <a
                            href={mapsSearchUrl(item.mapsQuery)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line px-4 text-sm font-bold text-ink hover:bg-surface-2"
                          >
                            <MapPin size={16} aria-hidden="true" /> {t("common.viewOnMap")}
                            <span className="sr-only">({t("common.opensNewTab")})</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </div>
        <p className="mt-8 text-sm text-muted">{t("explore.checkNote")}</p>
      </ExploreContainer>
    </>
  );
}
