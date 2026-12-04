"use client";

import { Landmark, MapPin } from "lucide-react";
import { PEOPLE } from "@/data/people";
import { useI18n } from "@/lib/i18n";
import { imageSrc } from "@/lib/images";
import { mapsSearchUrl } from "@/components/ui";
import { ExploreContainer, ExploreHero, PhotoOrPattern } from "@/components/explore/ExploreShell";

export default function PeoplePage() {
  const { t, l } = useI18n();
  return (
    <>
      <ExploreHero
        image={imageSrc("landmark-gur-emir")}
        kicker={t("explore.people.kicker")}
        title={t("explore.people.title")}
        subtitle={t("explore.people.subtitle")}
      />
      <ExploreContainer>
        <ul className="grid gap-6 lg:grid-cols-2">
          {PEOPLE.map((p) => (
            <li key={p.id}>
              <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-card sm:flex-row">
                <PhotoOrPattern src={p.image} alt={l(p.name)} sizes="(min-width:1024px) 20vw, (min-width:640px) 35vw, 100vw" className="aspect-[4/3] shrink-0 sm:aspect-auto sm:w-56" />
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs font-extrabold tracking-wider text-gold uppercase">{p.years}</p>
                  <h2 className="mt-1 text-2xl font-extrabold text-ink">{l(p.name)}</h2>
                  <p className="text-sm font-bold text-sky-ink">{l(p.role)}</p>
                  <p className="mt-2 text-sm text-muted">{l(p.bio)}</p>
                  {p.monuments.length > 0 && (
                    <div className="mt-4">
                      <h3 className="mb-2 inline-flex items-center gap-1.5 text-sm font-extrabold text-ink">
                        <Landmark size={16} aria-hidden="true" /> {t("explore.people.monuments")}
                      </h3>
                      <ul className="space-y-1.5">
                        {p.monuments.map((m) => (
                          <li key={`${m.lat},${m.lng}`}>
                            <a
                              href={mapsSearchUrl(`${m.lat},${m.lng}`)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-start gap-2 rounded-xl p-2 text-sm hover:bg-surface-2"
                            >
                              <MapPin size={16} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
                              <span>
                                <span className="block font-bold text-ink">{l(m.title)}</span>
                                <span className="block text-muted">{l(m.location)}</span>
                              </span>
                              <span className="sr-only">({t("common.opensNewTab")})</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ul>
      </ExploreContainer>
    </>
  );
}
