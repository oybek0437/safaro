"use client";

import Image from "next/image";
import { CITIES } from "@/data/cities";
import type { CityId } from "@/data/types";
import { useI18n } from "@/lib/i18n";
import { cx } from "@/components/ui";

/** Big photo banner used at the top of every explore page. */
export function ExploreHero({ image, kicker, title, subtitle }: { image: string; kicker: string; title: string; subtitle: string }) {
  return (
    <section className="relative isolate flex min-h-[380px] items-end overflow-hidden bg-[#001a34] text-white md:min-h-[460px]">
      <Image src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#001a34] via-[#001a34]/50 to-black/30" />
      <div className="mx-auto w-full max-w-[1440px] px-6 pt-28 pb-12 md:px-8 lg:px-24">
        <p className="text-sm font-extrabold tracking-[0.25em] text-gold uppercase">{kicker}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight md:text-6xl">{title}</h1>
        <p className="mt-3 max-w-3xl text-lg text-white/85 md:text-xl">{subtitle}</p>
      </div>
    </section>
  );
}

export function ExploreContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cx("mx-auto w-full max-w-[1440px] px-6 py-12 md:px-8 md:py-16 lg:px-24", className)}>{children}</div>
  );
}

/** "All cities" + one chip per city, as an accessible toggle group. */
export function CityFilter({
  value,
  onChange,
  counts,
}: {
  value: CityId | "all";
  onChange: (v: CityId | "all") => void;
  counts?: Partial<Record<CityId | "all", number>>;
}) {
  const { t, l } = useI18n();
  const items: { id: CityId | "all"; label: string }[] = [
    { id: "all", label: t("explore.allCities") },
    ...CITIES.map((c) => ({ id: c.id, label: l(c.name) })),
  ];
  return (
    <div role="group" aria-label={t("map.chooseCity")} className="flex flex-wrap gap-2">
      {items.map((it) => {
        const n = counts?.[it.id];
        if (n === 0) return null;
        return (
          <button
            key={it.id}
            type="button"
            aria-pressed={value === it.id}
            onClick={() => onChange(it.id)}
            className={cx(
              "min-h-11 rounded-full border px-5 text-sm font-bold transition-colors",
              value === it.id ? "border-brand bg-brand text-brand-fg" : "border-line bg-surface text-ink hover:bg-surface-2",
            )}
          >
            {it.label}
            {n !== undefined && <span className="ml-1.5 opacity-70">{n}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Photo area that falls back to a branded gradient when no photo is available. */
export function PhotoOrPattern({ src, alt, sizes, className }: { src?: string; alt: string; sizes: string; className?: string }) {
  return (
    <div className={cx("relative overflow-hidden bg-gradient-to-br from-[#002a50] via-[#0b4f86] to-[#00a9f3]", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover transition-transform duration-700 group-hover:scale-105" />
      ) : (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-5xl font-extrabold text-white/20">
          Safaro
        </span>
      )}
    </div>
  );
}
