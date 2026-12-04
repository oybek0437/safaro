"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { CentralAsiaGrid } from "@/components/home/CentralAsia";
import { SectionHeader } from "@/components/home/Sections";

export default function CentralAsiaPage() {
  const { t } = useI18n();
  return (
    <div className="mx-auto w-full max-w-[1440px] px-6 pt-28 pb-[calc(9rem+env(safe-area-inset-bottom))] md:px-8 lg:px-24 md:pt-32 md:pb-24">
      <Link href="/" className="mb-6 inline-flex items-center gap-1.5 font-bold text-sky-ink hover:underline">
        <ArrowLeft size={18} aria-hidden="true" /> {t("common.home")}
      </Link>
      <SectionHeader id="ca-page-title" kicker={t("site.ca.kicker")} title={t("site.discoverCentralAsia")} subtitle={t("site.ca.subtitle")} />
      <CentralAsiaGrid />
    </div>
  );
}
