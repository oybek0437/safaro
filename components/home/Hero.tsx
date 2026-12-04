"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Globe2, MapPin, Pause, Play } from "lucide-react";
import { HERO_SLIDES } from "@/data/showcase";
import { useI18n } from "@/lib/i18n";
import { imageSrc } from "@/lib/images";
import { cx } from "@/components/ui";
import { PlannerCard } from "./PlannerCard";

const INTERVAL = 7000;

export function Hero() {
  const { t, l } = useI18n();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = HERO_SLIDES.length;

  useEffect(() => {
    if (paused) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => window.clearTimeout(id);
  }, [index, paused, count]);

  const go = (i: number) => setIndex((i + count) % count);
  const slide = HERO_SLIDES[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t("site.hero.label")}
      className="relative isolate flex min-h-[640px] items-end overflow-hidden bg-[#001a34] text-white md:h-[100svh] md:min-h-[720px]"
    >
      {HERO_SLIDES.map((s, i) => (
        <div
          key={s.image}
          aria-hidden={i !== index}
          className={cx("absolute inset-0 -z-10 transition-opacity duration-[1400ms]", i === index ? "opacity-100" : "opacity-0")}
        >
          <Image
            src={imageSrc(s.image)}
            alt={i === index ? l(s.place) : ""}
            fill
            priority={i === 0}
            sizes="100vw"
            className={cx("object-cover", i === index && "kenburns")}
          />
        </div>
      ))}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#001a34] via-[#001a34]/45 to-black/25" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-black/55 via-black/10 to-transparent" />

      <div className="mx-auto grid w-full max-w-[1440px] items-end gap-10 px-6 pt-28 pb-16 md:px-8 lg:px-24 lg:grid-cols-[1fr_400px] lg:pb-24">
        <div aria-live="polite" className="max-w-3xl">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur">
            <MapPin size={16} className="text-gold" aria-hidden="true" />
            {l(slide.place)}
          </p>
          <p className="mb-2 text-base font-extrabold tracking-[0.3em] text-gold uppercase md:text-lg">{t("site.hero.kicker")}</p>
          <h1 key={index} className="text-5xl leading-[1.02] font-extrabold tracking-tight text-balance drop-shadow-lg md:text-7xl xl:text-8xl">
            {l(slide.headline)}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/90 md:text-2xl">{l(slide.subline)}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/plan"
              className="inline-flex min-h-14 items-center gap-2 rounded-full bg-gold px-8 text-lg font-extrabold text-gold-ink shadow-xl shadow-black/30 hover:bg-gold-hover"
            >
              {t("site.planMyTrip")}
            </Link>
            <Link
              href="/central-asia"
              className="inline-flex min-h-14 items-center gap-2 rounded-full border border-white/50 bg-white/10 px-7 text-lg font-bold backdrop-blur hover:bg-white/20"
            >
              <Globe2 size={20} aria-hidden="true" /> {t("site.discoverCentralAsia")}
            </Link>
          </div>

          <div className="mt-10 flex items-center gap-3">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label={t("site.hero.prev")}
              className="flex size-11 items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur hover:bg-white/20"
            >
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <div className="flex gap-2">
              {HERO_SLIDES.map((s, i) => (
                <button
                  key={s.image}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`${t("site.hero.slide", { n: i + 1 })}: ${l(s.place)}`}
                  aria-current={i === index ? "true" : undefined}
                  className="relative h-1.5 w-10 overflow-hidden rounded-full bg-white/30 md:w-14"
                >
                  {i === index && (
                    <span
                      key={`${index}-${paused}`}
                      className={cx("absolute inset-0 rounded-full bg-gold", !paused && "hero-progress")}
                      style={{ ["--hero-interval" as string]: `${INTERVAL}ms` }}
                    />
                  )}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label={t("site.hero.next")}
              className="flex size-11 items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur hover:bg-white/20"
            >
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? t("site.hero.play") : t("site.hero.pause")}
              className="flex size-11 items-center justify-center rounded-full border border-white/40 bg-white/10 backdrop-blur hover:bg-white/20"
            >
              {paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <PlannerCard />
      </div>
    </section>
  );
}
