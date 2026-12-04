"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Clock, Compass, X } from "lucide-react";
import { COUNTRIES } from "@/data/showcase";
import type { Country } from "@/data/showcase.types";
import { useI18n } from "@/lib/i18n";
import { imageSrc } from "@/lib/images";
import { Button } from "@/components/ui";

/** Four Central Asian countries; clicking one shows a "coming soon" dialog. */
export function CentralAsiaGrid() {
  const { t, l } = useI18n();
  const [open, setOpen] = useState<Country | null>(null);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <>
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {COUNTRIES.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => setOpen(c)}
              aria-haspopup="dialog"
              className="group relative isolate flex h-[420px] w-full flex-col justify-end overflow-hidden rounded-3xl p-6 text-left text-white shadow-card"
            >
              <Image
                src={imageSrc(c.image)}
                alt={l(c.highlight)}
                fill
                sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
                className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <span className="absolute top-5 right-5 inline-flex items-center gap-1.5 rounded-full bg-gold px-3 py-1 text-xs font-extrabold text-gold-ink uppercase">
                <Clock size={13} aria-hidden="true" /> {t("site.comingSoon")}
              </span>
              <span className="text-sm font-bold text-white/80">{l(c.highlight)}</span>
              <span className="text-3xl font-extrabold">{l(c.name)}</span>
              <span className="mt-1 text-white/85">{l(c.tagline)}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={ref}
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === ref.current) setOpen(null);
        }}
        aria-labelledby="ca-dialog-title"
        className="m-auto w-[min(32rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-line bg-surface p-0 text-fg shadow-card"
      >
        {open && (
          <div>
            <div className="relative h-48">
              <Image src={imageSrc(open.image)} alt={l(open.highlight)} fill sizes="512px" className="object-cover" />
              <button
                type="button"
                onClick={() => setOpen(null)}
                aria-label={t("common.close")}
                className="absolute top-3 right-3 flex size-11 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="space-y-3 p-6 text-center">
              <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-gold text-gold-ink">
                <Compass size={28} aria-hidden="true" />
              </span>
              <h2 id="ca-dialog-title" className="text-2xl font-extrabold text-ink">
                {l(open.name)} — {t("site.comingSoon")}
              </h2>
              <p className="text-muted">{t("site.ca.comingSoonText", { country: l(open.name) })}</p>
              <Button size="lg" className="w-full" onClick={() => setOpen(null)}>
                {t("site.ca.ok")}
              </Button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
