import type { PlanResult } from "@/lib/ai";
import type { Tier } from "@/data/types";
import { getCity } from "@/data/cities";
import type { LocalizedText, MessageKey, TFunction } from "@/lib/i18n";

/** Plain-text version of a plan for copying / sharing. */
export function planToText(
  result: PlanResult,
  tier: Tier,
  t: TFunction,
  l: (x: LocalizedText) => string,
  format: (usd: number) => string,
): string {
  const v = result.variants[tier];
  const city = getCity(result.request.cityId);
  const lines: string[] = [];
  lines.push(`Safaro — ${l(city.name)} · ${t("plan.daysCount", { n: result.request.days })} · ${t(`plan.tiers.${tier}` as MessageKey)}`);
  if (result.source === "mock") lines.push(`(${t("plan.mockBadge")})`);
  for (const day of v.days) {
    lines.push("");
    lines.push(t("plan.day", { n: day.day }));
    for (const s of day.stops) {
      const price = s.priceUSD > 0 ? format(s.priceUSD) : t("common.free");
      lines.push(`  ${s.time} — ${l(s.title)} (${price})`);
    }
  }
  lines.push("");
  lines.push(`${t("plan.total")}: ${format(v.totalUSD)} / ${t("plan.budget")}: ${format(result.request.budgetUSD)}`);
  lines.push(t("footer.disclaimer"));
  return lines.join("\n");
}
