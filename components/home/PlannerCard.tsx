"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, MapPin, Route } from "lucide-react";
import { CITIES } from "@/data/cities";
import type { CityId } from "@/data/types";
import { useI18n } from "@/lib/i18n";

/** Glass "Plan my trip" card shown at the side of the hero. */
export function PlannerCard() {
  const { t, l } = useI18n();
  const router = useRouter();
  const [city, setCity] = useState<CityId>("samarkand");
  const [days, setDays] = useState(3);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/plan?city=${city}&days=${days}`);
      }}
      aria-labelledby="planner-card-title"
      className="rounded-[2rem] border border-white/25 bg-white/12 p-6 text-white shadow-2xl backdrop-blur-xl"
    >
      <p className="text-xs font-extrabold tracking-[0.25em] text-gold uppercase">{t("site.planner.kicker")}</p>
      <h2 id="planner-card-title" className="mt-1 text-2xl font-extrabold">
        {t("site.planMyTrip")}
      </h2>
      <p className="mt-1 text-sm text-white/80">{t("site.planner.subtitle")}</p>

      <label htmlFor="pc-city" className="mt-5 mb-1.5 flex items-center gap-1.5 text-sm font-bold">
        <MapPin size={16} aria-hidden="true" /> {t("plan.city")}
      </label>
      <select
        id="pc-city"
        value={city}
        onChange={(e) => setCity(e.target.value as CityId)}
        className="min-h-12 w-full rounded-2xl border border-white/30 bg-white px-4 font-semibold text-[#0d1b2e]"
      >
        {CITIES.map((c) => (
          <option key={c.id} value={c.id}>
            {l(c.name)}
          </option>
        ))}
      </select>

      <label htmlFor="pc-days" className="mt-4 mb-1.5 flex items-center gap-1.5 text-sm font-bold">
        <CalendarDays size={16} aria-hidden="true" /> {t("plan.days")}
      </label>
      <select
        id="pc-days"
        value={days}
        onChange={(e) => setDays(Number(e.target.value))}
        className="min-h-12 w-full rounded-2xl border border-white/30 bg-white px-4 font-semibold text-[#0d1b2e]"
      >
        {[1, 2, 3, 4, 5, 6, 7].map((d) => (
          <option key={d} value={d}>
            {t("plan.daysCount", { n: d })}
          </option>
        ))}
      </select>

      <button
        type="submit"
        className="mt-5 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gold text-lg font-extrabold text-gold-ink hover:bg-gold-hover"
      >
        <Route size={20} aria-hidden="true" /> {t("site.planner.cta")}
      </button>
      <p className="mt-3 text-center text-xs text-white/70">{t("site.planner.note")}</p>
    </form>
  );
}
