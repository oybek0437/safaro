"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Route } from "lucide-react";
import { isCityId } from "@/data/cities";
import { generatePlan, type PlanRequest, type PlanResult } from "@/lib/ai";
import { useI18n } from "@/lib/i18n";
import { readJSON, useMounted, writeJSON } from "@/lib/store";
import { CardListSkeleton, ErrorBox, PageTitle } from "@/components/ui";
import { PlanForm, type PlanFormValue } from "./PlanForm";
import { PlanResultView } from "./PlanResultView";

const STORAGE_KEY = "safaro.lastPlan";

interface Saved {
  form: PlanFormValue;
  result: PlanResult | null;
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

  const [saved] = useState<Saved | null>(() => readJSON<Saved>(STORAGE_KEY));
  const [form, setForm] = useState<PlanFormValue>(() => {
    const base: PlanFormValue = saved?.form ?? {
      traveler: "foreign",
      cityId: "samarkand",
      days: 3,
      budgetUSD: 500,
      audioLang: locale,
      interests: ["history", "culture"],
    };
    return isCityId(cityParam) ? { ...base, cityId: cityParam } : base;
  });
  // If we arrived from the map with another city, don't show the old plan.
  const [result, setResult] = useState<PlanResult | null>(() =>
    saved?.result && (!isCityId(cityParam) || saved.result.request.cityId === cityParam) ? saved.result : null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const updateForm = (next: PlanFormValue) => {
    setForm(next);
    writeJSON(STORAGE_KEY, { form: next, result } satisfies Saved);
  };

  const submit = async () => {
    setLoading(true);
    setError(false);
    try {
      const req: PlanRequest = { ...form, locale };
      const res = await generatePlan(req);
      setResult(res);
      writeJSON(STORAGE_KEY, { form, result: res } satisfies Saved);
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
      <PlanForm value={form} onChange={updateForm} onSubmit={submit} loading={loading} />
      <div id="plan-result" className="scroll-mt-20" aria-live="polite">
        {loading && <CardListSkeleton count={4} />}
        {!loading && error && <ErrorBox message={t("errors.plan")} onRetry={submit} />}
        {!loading && !error && result && <PlanResultView result={result} />}
      </div>
    </div>
  );
}
