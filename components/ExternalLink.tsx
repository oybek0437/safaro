"use client";

import { useI18n } from "@/lib/i18n";

export function ExternalLink({ href, title, desc, icon }: { href: string; title: string; desc: string; icon: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3 hover:border-gold"
    >
      <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold text-gold-ink">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-extrabold text-ink">{title}</span>
        <span className="block text-sm text-muted">{desc}</span>
      </span>
      <span className="sr-only">({t("common.opensNewTab")})</span>
    </a>
  );
}
