"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Clock } from "lucide-react";
import { DEFAULT_GUIDE } from "@/data/guides";
import type { ActivityId } from "@/data/guide.types";
import { useI18n } from "@/lib/i18n";
import { ActivityPicker } from "@/components/guide/activities";
import { rankRegions } from "@/components/guide/RegionsView";
import { SectionHeader } from "./Sections";

/** "What do you want to do?" → the best regions for it. */
export function TripFinder() {
  const { t, l } = useI18n();
  const [activity, setActivity] = useState<ActivityId | null>("history");
  const regions = rankRegions(DEFAULT_GUIDE.regions, activity).slice(0, 3);
  const href = activity ? `/regions?activity=${activity}` : "/regions";

  return (
    <section aria-labelledby="finder-title" id="where-to-go" className="scroll-mt-24 bg-[#001a34] py-20 text-white md:py-28">
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-8 lg:px-24">
        <SectionHeader
          id="finder-title"
          dark
          kicker={t("guide.finderKicker")}
          title={t("guide.pickActivity")}
          subtitle={t("guide.finderSubtitle")}
          action={
            <Link href={href} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-6 font-extrabold text-gold-ink hover:bg-gold-hover">
              {t("guide.allRegionsCta")} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          }
        />
        <ActivityPicker value={activity} onChange={setActivity} dark />
        <ul className="mt-8 grid gap-5 md:grid-cols-3" aria-live="polite">
          {regions.map((r) => (
            <li key={r.id}>
              <Link href={`/regions${activity ? `?activity=${activity}` : ""}#region-${r.id}`} className="group relative block aspect-[4/5] overflow-hidden rounded-3xl">
                <Image src={r.image} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute inset-x-5 bottom-5">
                  <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">
                    <Clock size={13} aria-hidden="true" /> {t("guide.days", { n: r.days })}
                  </p>
                  <h3 className="mt-2 text-2xl font-extrabold">{l(r.name)}</h3>
                  <p className="text-sm text-white/80">{l(r.tagline)}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
