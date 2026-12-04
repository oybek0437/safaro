"use client";

import { Check, Loader2, Sparkles } from "lucide-react";
import { CITIES } from "@/data/cities";
import { INTERESTS, LOCALES, type CityId, type Interest, type Locale } from "@/data/types";
import type { TravelerType } from "@/lib/ai";
import { LANGUAGE_NAMES, useI18n } from "@/lib/i18n";
import { useCurrency } from "@/lib/currency";
import { Button, Card, Segmented, SelectField, cx } from "@/components/ui";

export interface PlanFormValue {
  traveler: TravelerType;
  cityId: CityId;
  days: number;
  budgetUSD: number;
  audioLang: Locale;
  interests: Interest[];
}

export function PlanForm({
  value,
  onChange,
  onSubmit,
  loading,
}: {
  value: PlanFormValue;
  onChange: (v: PlanFormValue) => void;
  onSubmit: () => void;
  loading: boolean;
}) {
  const { t, l } = useI18n();
  const { format } = useCurrency();
  const set = <K extends keyof PlanFormValue>(k: K, v: PlanFormValue[K]) => onChange({ ...value, [k]: v });

  const toggleInterest = (i: Interest) =>
    set("interests", value.interests.includes(i) ? value.interests.filter((x) => x !== i) : [...value.interests, i]);

  return (
    <Card as="section" aria-labelledby="plan-form-title">
      <h2 id="plan-form-title" className="sr-only">
        {t("plan.formTitle")}
      </h2>
      <form
        className="space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <fieldset disabled={loading} className="space-y-5 disabled:opacity-70">
        <Segmented<TravelerType>
          name="traveler"
          label={t("plan.traveler")}
          value={value.traveler}
          onChange={(v) => set("traveler", v)}
          options={[
            { value: "foreign", label: t("plan.travelerForeign") },
            { value: "local", label: t("plan.travelerLocal") },
          ]}
        />

        <SelectField<CityId>
          id="plan-city"
          label={t("plan.city")}
          value={value.cityId}
          onChange={(v) => set("cityId", v)}
          options={CITIES.map((c) => ({ value: c.id, label: l(c.name) }))}
        />

        <fieldset>
          <legend className="mb-2 text-sm font-bold text-ink">{t("plan.days")}</legend>
          <div className="grid grid-cols-7 gap-1.5">
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <label
                key={d}
                className={cx(
                  "flex min-h-12 cursor-pointer items-center justify-center rounded-xl border text-base font-extrabold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-sky",
                  value.days === d ? "border-brand bg-brand text-brand-fg" : "border-line bg-surface text-ink hover:bg-surface-2",
                )}
              >
                <input
                  type="radio"
                  name="days"
                  value={d}
                  checked={value.days === d}
                  onChange={() => set("days", d)}
                  className="sr-only"
                />
                <span aria-hidden="true">{d}</span>
                <span className="sr-only">{t("plan.daysCount", { n: d })}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <div className="mb-2 flex items-baseline justify-between gap-2">
            <label htmlFor="plan-budget" className="text-sm font-bold text-ink">
              {t("plan.budget")}
            </label>
            <output htmlFor="plan-budget" className="text-lg font-extrabold text-ink">
              {format(value.budgetUSD)}
            </output>
          </div>
          <input
            id="plan-budget"
            type="range"
            min={100}
            max={2000}
            step={50}
            value={value.budgetUSD}
            onChange={(e) => set("budgetUSD", Number(e.target.value))}
            aria-valuetext={format(value.budgetUSD)}
            className="h-8 w-full cursor-pointer"
          />
          <div className="flex justify-between text-xs text-muted" aria-hidden="true">
            <span>{format(100)}</span>
            <span>{format(2000)}</span>
          </div>
        </div>

        <SelectField<Locale>
          id="plan-audio-lang"
          label={t("plan.audioLang")}
          value={value.audioLang}
          onChange={(v) => set("audioLang", v)}
          options={LOCALES.map((x) => ({ value: x, label: LANGUAGE_NAMES[x] }))}
        />

        <fieldset>
          <legend className="mb-2 text-sm font-bold text-ink">{t("plan.interests")}</legend>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((i) => {
              const on = value.interests.includes(i);
              return (
                <label
                  key={i}
                  className={cx(
                    "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm font-bold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-sky",
                    on ? "border-gold bg-gold-soft text-ink" : "border-line bg-surface text-muted hover:text-ink",
                  )}
                >
                  <input type="checkbox" checked={on} onChange={() => toggleInterest(i)} className="sr-only" />
                  {on && <Check size={16} aria-hidden="true" />}
                  {t(`interests.${i}`)}
                </label>
              );
            })}
          </div>
        </fieldset>

        </fieldset>

        <Button type="submit" size="lg" className="w-full text-lg" disabled={loading}>
          {loading ? <Loader2 size={20} className="animate-spin" aria-hidden="true" /> : <Sparkles size={20} aria-hidden="true" />}
          {loading ? t("plan.generating") : t("plan.generate")}
        </Button>
      </form>
    </Card>
  );
}
