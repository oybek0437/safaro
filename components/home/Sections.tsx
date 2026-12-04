"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import {
  ArrowRight,
  BedDouble,
  ChevronLeft,
  ChevronRight,
  Languages,
  Map,
  MapPin,
  Route,
  UtensilsCrossed,
} from "lucide-react";
import { DISHES, FOOD_STREETS, LANDMARKS, MODERN, PROMOS } from "@/data/showcase";
import type { ShowcaseItem } from "@/data/showcase.types";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { imageSrc } from "@/lib/images";
import { cx } from "@/components/ui";

export function SectionHeader({
  id,
  kicker,
  title,
  subtitle,
  dark = false,
  action,
}: {
  id: string;
  kicker: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
      <div className="max-w-3xl">
        <p className={cx("text-sm font-extrabold tracking-[0.25em] uppercase", dark ? "text-gold" : "text-sky-ink")}>{kicker}</p>
        <h2 id={id} className={cx("mt-2 text-4xl font-extrabold tracking-tight md:text-5xl", dark ? "text-white" : "text-ink")}>
          {title}
        </h2>
        {subtitle && <p className={cx("mt-3 text-lg", dark ? "text-white/75" : "text-muted")}>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

function Container({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cx("mx-auto w-full max-w-[1440px] px-6 md:px-8 lg:px-24", className)}>{children}</div>;
}

/** Photo card with text over a gradient. Links to the map when the item has a city. */
function PhotoCard({
  item,
  className,
  sizes,
  large = false,
}: {
  item: ShowcaseItem;
  className?: string;
  sizes: string;
  large?: boolean;
}) {
  const { t, l } = useI18n();
  const body = (
    <>
      <Image
        src={imageSrc(item.image)}
        alt={l(item.title)}
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white md:p-6">
        <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">
          <MapPin size={13} aria-hidden="true" /> {l(item.location)}
        </p>
        <h3 className={cx("font-extrabold leading-tight", large ? "text-3xl md:text-4xl" : "text-xl md:text-2xl")}>{l(item.title)}</h3>
        <p className={cx("mt-1.5 text-white/85", large ? "max-w-xl text-base md:text-lg" : "line-clamp-2 text-sm")}>{l(item.description)}</p>
        {item.cityId && (
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-extrabold text-gold">
            {t("site.exploreOnMap")} <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
          </span>
        )}
      </div>
    </>
  );
  const cls = cx("group relative block overflow-hidden rounded-3xl bg-surface-2 shadow-card", className);
  return item.cityId ? (
    <Link href={`/map?city=${item.cityId}`} className={cls}>
      {body}
    </Link>
  ) : (
    <article className={cls}>{body}</article>
  );
}

export function LandmarksSection() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="landmarks-title" id="landmarks" className="scroll-mt-24 py-20 md:py-28">
      <Container>
        <SectionHeader
          id="landmarks-title"
          kicker={t("site.landmarks.kicker")}
          title={t("site.landmarks.title")}
          subtitle={t("site.landmarks.subtitle")}
          action={<SeeAll href="/places" label={t("explore.seeAll")} />}
        />
        <div className="grid auto-rows-[260px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {LANDMARKS.map((item, i) => (
            <PhotoCard
              key={item.id}
              item={item}
              large={i === 0}
              className={cx(i === 0 && "sm:col-span-2 lg:row-span-2", i === LANDMARKS.length - 1 && "lg:col-span-2")}
              sizes={i === 0 ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function PromoSection() {
  const { l } = useI18n();
  return (
    <section aria-label="Promo" className="pb-20 md:pb-28">
      <Container>
        <div className="grid gap-5 lg:grid-cols-3">
          {PROMOS.map((p) => (
            <Link
              key={p.id}
              href={p.href}
              className="group relative isolate flex min-h-[320px] flex-col justify-end overflow-hidden rounded-3xl p-7 text-white shadow-card"
            >
              <Image
                src={imageSrc(p.image)}
                alt=""
                fill
                sizes="(min-width:1024px) 33vw, 100vw"
                className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#001a34]/95 via-[#001a34]/40 to-transparent" />
              <span className="mb-3 w-fit rounded-full bg-gold px-3 py-1 text-xs font-extrabold tracking-wide text-gold-ink uppercase">
                {l(p.badge)}
              </span>
              <h3 className="text-2xl font-extrabold leading-tight">{l(p.title)}</h3>
              <p className="mt-2 text-white/85">{l(p.description)}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 font-extrabold text-gold">
                {l(p.cta)} <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function DishesSection() {
  const { t, l } = useI18n();
  const track = useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const arrow = "flex size-12 items-center justify-center rounded-full border border-line bg-surface text-ink shadow-card hover:bg-surface-2";

  return (
    <section aria-labelledby="dishes-title" id="dishes" className="scroll-mt-24 bg-gold-soft/60 py-20 md:py-28 dark:bg-surface">
      <Container>
        <SectionHeader
          id="dishes-title"
          kicker={t("site.dishes.kicker")}
          title={t("site.dishes.title")}
          subtitle={t("site.dishes.subtitle")}
          action={
            <div className="flex gap-2">
              <button type="button" onClick={() => scroll(-1)} aria-label={t("site.prev")} className={arrow}>
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => scroll(1)} aria-label={t("site.next")} className={arrow}>
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            </div>
          }
        />
        <ul ref={track} className="no-scrollbar -mx-2 flex snap-x snap-mandatory gap-5 overflow-x-auto px-2 pb-4">
          {DISHES.map((d) => (
            <li key={d.id} className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[calc(25%-15px)]">
              <article className="group h-full overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image
                    src={imageSrc(d.image)}
                    alt={l(d.title)}
                    fill
                    sizes="(min-width:1024px) 25vw, (min-width:640px) 45vw, 80vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <p className="text-xs font-bold text-sky-ink">{l(d.location)}</p>
                  <h3 className="mt-1 text-xl font-extrabold text-ink">{l(d.title)}</h3>
                  <p className="mt-1.5 text-sm text-muted">{l(d.description)}</p>
                </div>
              </article>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <SeeAll href="/cuisine" label={t("explore.seeAll")} />
        </div>
      </Container>
    </section>
  );
}

export function FoodStreetsSection() {
  const { t } = useI18n();
  const spans = [
    "lg:col-span-4 lg:row-span-2",
    "lg:col-span-2",
    "lg:col-span-2",
    "lg:col-span-3",
    "lg:col-span-3",
  ];
  return (
    <section aria-labelledby="food-streets-title" id="food-streets" className="scroll-mt-24 py-20 md:py-28">
      <Container>
        <SectionHeader
          id="food-streets-title"
          kicker={t("site.foodStreets.kicker")}
          title={t("site.foodStreets.title")}
          subtitle={t("site.foodStreets.subtitle")}
          action={<SeeAll href="/cuisine#street-food" label={t("explore.seeAll")} />}
        />
        <div className="grid auto-rows-[260px] grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6 lg:gap-5">
          {FOOD_STREETS.map((item, i) => (
            <PhotoCard
              key={item.id}
              item={item}
              large={i === 0}
              className={cx(spans[i], i === 0 && "sm:col-span-2")}
              sizes={i === 0 ? "(min-width:1024px) 66vw, 100vw" : "(min-width:1024px) 40vw, (min-width:640px) 50vw, 100vw"}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

export function ModernSection() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="modern-title" id="modern" className="scroll-mt-24 bg-[#001a34] py-20 md:py-28">
      <Container>
        <SectionHeader id="modern-title" dark kicker={t("site.modern.kicker")} title={t("site.modern.title")} subtitle={t("site.modern.subtitle")} />
        <div className="grid auto-rows-[340px] grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MODERN.map((item) => (
            <PhotoCard key={item.id} item={item} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="ring-1 ring-white/10" />
          ))}
        </div>
      </Container>
    </section>
  );
}

const TOOLS: { href: string; title: MessageKey; desc: MessageKey; Icon: typeof Route }[] = [
  { href: "/plan", title: "nav.plan", desc: "home.planDesc", Icon: Route },
  { href: "/map", title: "nav.map", desc: "home.mapDesc", Icon: Map },
  { href: "/translate", title: "nav.translate", desc: "home.translateDesc", Icon: Languages },
  { href: "/food", title: "nav.food", desc: "home.foodDesc", Icon: UtensilsCrossed },
  { href: "/stay", title: "nav.stay", desc: "home.stayDesc", Icon: BedDouble },
];

export function ToolsSection() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="tools-title" className="py-20 md:py-24">
      <Container>
        <SectionHeader id="tools-title" kicker={t("site.tools.kicker")} title={t("site.tools.title")} subtitle={t("site.tools.subtitle")} />
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {TOOLS.map(({ href, title, desc, Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="group flex h-full flex-col gap-3 rounded-3xl border border-line bg-surface p-6 shadow-card transition-colors hover:border-gold"
              >
                <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-2xl bg-brand text-brand-fg group-hover:bg-gold group-hover:text-gold-ink">
                  <Icon size={24} />
                </span>
                <span className="text-lg font-extrabold text-ink">{t(title)}</span>
                <span className="text-sm text-muted">{t(desc)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function SeeAll({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 items-center gap-2 rounded-full border border-line bg-surface px-5 font-extrabold text-ink shadow-card hover:border-gold"
    >
      {label} <ArrowRight size={18} aria-hidden="true" />
    </Link>
  );
}
