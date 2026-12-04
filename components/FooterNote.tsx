"use client";

import { useI18n } from "@/lib/i18n";
import { RateInfo } from "./RateInfo";

export function FooterNote() {
  const { t } = useI18n();
  return (
    <div className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-[1050] md:hidden border-t border-line/60 bg-bg/90 backdrop-blur">
      <p className="mx-auto line-clamp-2 max-w-3xl px-4 py-1 text-center text-[11px] leading-snug text-muted">
        {t("footer.disclaimer")} · <RateInfo compact />
      </p>
    </div>
  );
}
