"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Button, Card, buttonClass } from "@/components/ui";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useI18n();
  return (
    <Card role="alert" className="flex flex-col items-center gap-4 py-10 text-center">
      <AlertTriangle size={40} className="text-danger" aria-hidden="true" />
      <p className="text-lg font-bold text-ink">{t("errors.page")}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button onClick={reset}>
          <RotateCcw size={18} aria-hidden="true" /> {t("common.retry")}
        </Button>
        <Link href="/" className={buttonClass("secondary")}>
          {t("common.home")}
        </Link>
      </div>
    </Card>
  );
}
