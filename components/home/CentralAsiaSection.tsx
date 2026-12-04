"use client";

import { useI18n } from "@/lib/i18n";
import { CentralAsiaGrid } from "./CentralAsia";
import { SectionHeader } from "./Sections";

export function CentralAsiaSection() {
  const { t } = useI18n();
  return (
    <section aria-labelledby="central-asia-title" id="central-asia" className="scroll-mt-24 bg-sky-soft/60 py-20 md:py-28 dark:bg-surface">
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-8 lg:px-24">
        <SectionHeader id="central-asia-title" kicker={t("site.ca.kicker")} title={t("site.discoverCentralAsia")} subtitle={t("site.ca.subtitle")} />
        <CentralAsiaGrid />
      </div>
    </section>
  );
}
