"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PEOPLE } from "@/data/people";
import { useI18n } from "@/lib/i18n";
import { PhotoOrPattern } from "@/components/explore/ExploreShell";
import { SectionHeader } from "./Sections";

/** Teaser of famous historical figures on the home page. */
export function PeopleSection() {
  const { t, l } = useI18n();
  const top = PEOPLE.filter((p) => p.image).slice(0, 4);
  return (
    <section aria-labelledby="people-title" id="people" className="scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-8 lg:px-24">
        <SectionHeader
          id="people-title"
          kicker={t("explore.people.kicker")}
          title={t("explore.people.title")}
          subtitle={t("explore.people.subtitle")}
          action={
            <Link
              href="/people"
              className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-surface px-5 font-extrabold text-ink shadow-card hover:border-gold"
            >
              {t("explore.seeAll")} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          }
        />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {top.map((p) => (
            <li key={p.id}>
              <Link href="/people" className="group block h-full overflow-hidden rounded-3xl border border-line bg-surface shadow-card hover:border-gold">
                <PhotoOrPattern src={p.image} alt={l(p.name)} sizes="(min-width:1024px) 25vw, 50vw" className="aspect-[4/5]" />
                <div className="p-5">
                  <p className="text-xs font-extrabold tracking-wider text-gold uppercase">{p.years}</p>
                  <h3 className="mt-1 text-xl font-extrabold text-ink">{l(p.name)}</h3>
                  <p className="text-sm text-muted">{l(p.role)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
