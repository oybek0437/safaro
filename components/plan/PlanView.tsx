"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Route } from "lucide-react";
import { isCityId } from "@/data/cities";
import { INTERESTS } from "@/data/types";
import { generatePlan, type PlanRequest, type PlanResult } from "@/lib/ai";
import { isLocale, useI18n } from "@/lib/i18n";
import { readJSON, useMounted, writeJSON } from "@/lib/store";
import { CardListSkeleton, ErrorBox, PageTitle } from "@/components/ui";
import { PlanForm, type PlanFormValue } from "./PlanForm";
import { PlanResultView } from "./PlanResultView";

const STORAGE_KEY = "safaro.lastPlan";
// v2: Uzbek text switched to the new alphabet (Ö Ğ Ş Ç)
const STORAGE_VERSION = 2;

interface Saved {
  version: number;
  form: PlanFormValue;
  result: PlanResult | null;
}

function isValidForm(f: unknown): f is PlanFormValue {
  const v = f as PlanFormValue | null;
  return (
    !!v &&
    (v.traveler === "foreign" || v.traveler === "local") &&
    isCityId(v.cityId) &&
    Number.isInteger(v.days) &&
    v.days >= 1 &&
    v.days <= 7 &&
    typeof v.budgetUSD === "number" &&
    v.budgetUSD >= 100 &&
    v.budgetUSD <= 2000 &&
    isLocale(v.audioLang) &&
    Array.isArray(v.interests) &&
    v.interests.every((i) => (INTERESTS as readonly string[]).includes(i))
  );
}

function isValidResult(r: unknown): r is PlanResult {
  const v = r as PlanResult | null;
  return (
    !!v &&
    isValidForm(v.request) &&
    (["economy", "premium"] as const).every(
      (tier) => Array.isArray(v.variants?.[tier]?.days) && v.variants[tier].days.length > 0 && !!v.variants[tier].costs,
    )
  );
}

/** Read the saved plan, ignoring anything corrupted or from an older format. */
function loadSaved(): Saved | null {
  const raw = readJSON<Saved>(STORAGE_KEY);
  if (!raw || raw.version !== STORAGE_VERSION || !isValidForm(raw.form)) return null;
  return { ...raw, result: isValidResult(raw.result) ? raw.result : null };
}

export function PlanView() {
  const mounted = useMounted();
  if (!mounted) return <CardListSkeleton count={3} />;
  return <PlanViewClient />;
}

function PlanViewClient() {
  const { t, locale } = useI18n();
  const params = useSearchParams();
  const cityParam = params.get("city");
  const daysParam = Number(params.get("days"));
  const validDays = Number.isInteger(daysParam) && daysParam >= 1 && daysParam <= 7 ? daysParam : null;

  const [saved] = useState<Saved | null>(loadSaved);
  const [form, setForm] = useState<PlanFormValue>(() => {
    const base: PlanFormValue = saved?.form ?? {
      traveler: "foreign",
      cityId: "samarkand",
      days: 3,
      budgetUSD: 500,
      audioLang: locale,
      interests: ["history", "culture"],
    };
    return {
      ...base,
      ...(isCityId(cityParam) ? { cityId: cityParam } : {}),
      ...(validDays ? { days: validDays } : {}),
    };
  });
  // If we arrived from the map with another city, don't show the old plan.
  const [result, setResult] = useState<PlanResult | null>(() =>
    saved?.result && (!isCityId(cityParam) || saved.result.request.cityId === cityParam) ? saved.result : null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const updateForm = (next: PlanFormValue) => {
    setForm(next);
    writeJSON(STORAGE_KEY, { version: STORAGE_VERSION, form: next, result } satisfies Saved);
  };

  const submit = async () => {
    setLoading(true);
    setError(false);
    try {
      const submitted = form;
      const req: PlanRequest = { ...submitted, locale };
      const res = await generatePlan(req);
      setResult(res);
      writeJSON(STORAGE_KEY, { version: STORAGE_VERSION, form: submitted, result: res } satisfies Saved);
      requestAnimationFrame(() =>
        document.getElementById("plan-result")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      );
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageTitle title={t("plan.title")} subtitle={t("plan.subtitle")} icon={<Route size={22} />} />
      <div className="space-y-5 lg:grid lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start lg:gap-8 lg:space-y-0">
      <div className="lg:sticky lg:top-28">
        <PlanForm value={form} onChange={updateForm} onSubmit={submit} loading={loading} />
      </div>
      <div>
      <p role="status" className="sr-only">
        {loading ? t("plan.generating") : result ? t("plan.ready") : ""}
      </p>
      <div id="plan-result" className="scroll-mt-20" aria-busy={loading}>
        {loading && <CardListSkeleton count={4} />}
        {!loading && error && <ErrorBox message={t("errors.plan")} onRetry={submit} />}
        {!loading && !error && result && <PlanResultView key={result.generatedAt} result={result} />}
        {!loading && !error && !result && (
          <div className="hidden min-h-80 flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-line p-10 text-center text-muted lg:flex">
            <Route size={40} className="text-gold" aria-hidden="true" />
            <p className="max-w-sm text-lg font-semibold">{t("site.planEmpty")}</p>
          </div>
        )}
      </div>
      </div>
      </div>
    </div>
  );
}
