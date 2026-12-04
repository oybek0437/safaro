"use client";

import Image from "next/image";
import Link from "next/link";
import { TOP10_IDS } from "@/data/top10.types";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { TOP10_COVERS, TOP10_ICONS } from "@/components/top10/meta";
import { SectionHeader } from "./Sections";

export function Top10Section() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="top10-title" id="top10" className="scroll-mt-24 py-20 md:py-28">
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-8 lg:px-24">
        <SectionHeader id="top10-title" kicker={t("top10.kicker")} title={t("top10.title")} subtitle={t("top10.subtitle")} />
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOP10_IDS.map((id) => {
            const Icon = TOP10_ICONS[id];
            return (
              <li key={id}>
                <Link href={`/top10?list=${id}`} className="group relative block aspect-[16/10] overflow-hidden rounded-3xl">
                  <Image src={TOP10_COVERS[id]} alt="" fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10" />
                  <span className="absolute top-4 left-4 rounded-2xl bg-gold px-3 py-1.5 text-lg font-extrabold text-gold-ink">TOP 10</span>
                  <div className="absolute inset-x-5 bottom-5 text-white">
                    <Icon size={26} className="text-gold" aria-hidden="true" />
                    <h3 className="mt-1 text-2xl font-extrabold">{t(`top10.lists.${id}.title` as MessageKey)}</h3>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
