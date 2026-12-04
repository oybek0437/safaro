"use client";

import { AlertTriangle, RotateCcw, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function Card({
  className,
  children,
  as: As = "div",
  ...rest
}: React.HTMLAttributes<HTMLElement> & { as?: "div" | "section" | "article" | "li" }) {
  return (
    <As
      className={cx("rounded-3xl border border-line bg-surface p-4 shadow-card sm:p-5", className)}
      {...rest}
    >
      {children}
    </As>
  );
}

type BtnVariant = "primary" | "brand" | "secondary" | "ghost";

const BTN: Record<BtnVariant, string> = {
  primary: "bg-gold text-gold-ink hover:bg-gold-hover",
  brand: "bg-brand text-brand-fg hover:bg-brand-hover",
  secondary: "border border-line bg-surface text-ink hover:bg-surface-2",
  ghost: "text-ink hover:bg-surface-2",
};

export function buttonClass(variant: BtnVariant = "primary", size: "md" | "lg" | "sm" = "md") {
  return cx(
    "inline-flex items-center justify-center gap-2 rounded-2xl font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60",
    size === "lg" && "min-h-14 px-6 text-base",
    size === "md" && "min-h-12 px-4 text-sm",
    size === "sm" && "min-h-10 px-3 text-sm",
    BTN[variant],
  );
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant;
  size?: "md" | "lg" | "sm";
}) {
  return <button type="button" className={cx(buttonClass(variant, size), className)} {...rest} />;
}

/** Accessible segmented control (radio group). */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  name,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; icon?: React.ReactNode }[];
  onChange: (v: T) => void;
  name: string;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold text-ink">{label}</legend>
      <div className="grid gap-1 rounded-2xl bg-surface-2 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
        {options.map((o) => {
          const checked = o.value === value;
          return (
            <label
              key={o.value}
              className={cx(
                "flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-center text-sm font-bold transition-colors has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-sky",
                checked ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink",
              )}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                className="sr-only"
              />
              {o.icon}
              {o.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  id,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  id: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-bold text-ink">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          className="min-h-12 w-full appearance-none rounded-2xl border border-line bg-surface px-4 pr-10 text-base font-semibold text-fg"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted">
          ▾
        </span>
      </div>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cx("skeleton", className)} />;
}

export function CardListSkeleton({ count = 5 }: { count?: number }) {
  const { t } = useI18n();
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <span className="sr-only">{t("common.loading")}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="rounded-3xl border border-line bg-surface p-4">
          <Skeleton className="mb-3 h-5 w-2/3" />
          <Skeleton className="mb-2 h-4 w-full" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <div role="alert" className="flex flex-col gap-3 rounded-3xl border border-danger/30 bg-danger-soft p-4 text-fg">
      <div className="flex items-start gap-2">
        <AlertTriangle size={20} className="mt-0.5 shrink-0 text-danger" aria-hidden="true" />
        <p className="font-semibold">{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} className="self-start">
          <RotateCcw size={16} aria-hidden="true" /> {t("common.retry")}
        </Button>
      )}
    </div>
  );
}

/** "Sample data — AI coming soon" badge */
export function MockBadge({ text }: { text: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-soft px-3 py-1.5 text-xs font-bold text-sky-ink">
      <Sparkles size={14} aria-hidden="true" />
      {text}
    </span>
  );
}

export function PageTitle({ title, subtitle, icon }: { title: string; subtitle?: string; icon?: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-start gap-3 md:mb-8 md:gap-4">
      {icon && (
        <span aria-hidden="true" className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-2xl bg-brand text-brand-fg">
          {icon}
        </span>
      )}
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink md:text-4xl">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-muted md:mt-1.5 md:text-lg">{subtitle}</p>}
      </div>
    </div>
  );
}

export function mapsSearchUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
