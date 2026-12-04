"use client";

import { IMAGE_CREDITS } from "@/data/imageCredits";
import { PLACE_PHOTOS } from "@/data/credits/places";
import { PEOPLE_PHOTOS } from "@/data/credits/people";
import { DISH_PHOTOS } from "@/data/credits/dishes";
import { useI18n } from "@/lib/i18n";
import { SectionHeader } from "@/components/home/Sections";

interface Row {
  key: string;
  sourceUrl: string;
  author: string;
  license: string;
  licenseUrl: string;
}

const ROWS: Row[] = [
  ...Object.values(IMAGE_CREDITS).map((c) => ({ ...c, key: c.id })),
  ...Object.values(PLACE_PHOTOS).map((c) => ({ ...c, key: c.src })),
  ...Object.values(PEOPLE_PHOTOS).map((c) => ({ ...c, key: c.src })),
  ...Object.values(DISH_PHOTOS).map((c) => ({ ...c, key: c.src })),
];

function fileName(url: string) {
  const part = url.split("File:")[1];
  if (!part) return url;
  try {
    return decodeURIComponent(part).replaceAll("_", " ");
  } catch {
    return part;
  }
}

export default function CreditsPage() {
  const { t } = useI18n();
  return (
    <div className="mx-auto w-full max-w-5xl px-6 pt-28 pb-[calc(9rem+env(safe-area-inset-bottom))] md:px-8 md:pt-32 md:pb-24">
      <SectionHeader id="credits-title" kicker="Wikimedia Commons" title={t("site.credits.title")} subtitle={t("site.credits.subtitle")} />
      <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface">
        {ROWS.map((c) => (
          <li key={c.key} className="flex flex-col gap-1 p-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-bold break-all text-sky-ink hover:underline">
              {fileName(c.sourceUrl)}
            </a>
            <span className="shrink-0 text-muted">
              {c.author} ·{" "}
              {c.licenseUrl ? (
                <a href={c.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  {c.license}
                </a>
              ) : (
                c.license
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
