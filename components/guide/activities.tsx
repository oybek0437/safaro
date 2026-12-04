"use client";

import {
  Camera,
  Flower2,
  Landmark,
  Mountain,
  ShoppingBag,
  Building2,
  Soup,
  Sparkles,
  Sun,
  TreePine,
  Palette,
  type LucideIcon,
} from "lucide-react";
import { ACTIVITY_IDS, type ActivityId, type Season } from "@/data/guide.types";
import { useI18n, type MessageKey } from "@/lib/i18n";
import { cx } from "@/components/ui";

export const ACTIVITY_ICONS: Record<ActivityId, LucideIcon> = {
  history: Landmark,
  food: Soup,
  mountains: Mountain,
  desert: Sun,
  crafts: Palette,
  pilgrimage: Sparkles,
  nature: TreePine,
  city: Building2,
  photo: Camera,
  shopping: ShoppingBag,
};

export const SEASON_ICON = Flower2;

export function useActivityLabel() {
  const { t } = useI18n();
  return (a: ActivityId) => t(`guide.activities.${a}` as MessageKey);
}

export function useSeasonLabel() {
  const { t } = useI18n();
  return (s: Season) => t(`guide.seasons.${s}` as MessageKey);
}

/** Big chip picker: "What do you want to do?" (single choice, click again to clear). */
export function ActivityPicker({
  value,
  onChange,
  dark = false,
}: {
  value: ActivityId | null;
  onChange: (v: ActivityId | null) => void;
  dark?: boolean;
}) {
  const { t } = useI18n();
  const label = useActivityLabel();
  return (
    <div role="group" aria-label={t("guide.pickActivity")} className="flex flex-wrap gap-2.5">
      {ACTIVITY_IDS.map((a) => {
        const Icon = ACTIVITY_ICONS[a];
        const on = value === a;
        return (
          <button
            key={a}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? null : a)}
            className={cx(
              "inline-flex min-h-12 items-center gap-2 rounded-full border px-4 text-[15px] font-bold transition-colors",
              on
                ? "border-gold bg-gold text-gold-ink shadow-lg shadow-gold/20"
                : dark
                  ? "border-white/25 bg-white/10 text-white hover:bg-white/20"
                  : "border-line bg-surface text-ink hover:border-gold",
            )}
          >
            <Icon size={18} aria-hidden="true" />
            {label(a)}
          </button>
        );
      })}
    </div>
  );
}
