"use client";

import { useI18n } from "@/lib/i18n";
import { RateInfo } from "./RateInfo";

export function FooterNote() {
  const { t } = useI18n();
  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[1050] border-t border-line/60 bg-bg/90 backdrop-blur">
      <p className="mx-auto max-w-3xl truncate px-4 py-1.5 text-center text-[11px] text-muted">
        {t("footer.disclaimer")} · <RateInfo compact />
      </p>
    </div>
  );
}
