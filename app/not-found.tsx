"use client";

import Link from "next/link";
import { MapPinOff } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Card, buttonClass } from "@/components/ui";

export default function NotFound() {
  const { t } = useI18n();
  return (
    <Card className="flex flex-col items-center gap-4 py-10 text-center">
      <MapPinOff size={40} className="text-sky-ink" aria-hidden="true" />
      <p className="text-lg font-bold text-ink">{t("errors.notFound")}</p>
      <Link href="/" className={buttonClass("primary")}>
        {t("common.home")}
      </Link>
    </Card>
  );
}
