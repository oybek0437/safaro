"use client";

import { useRef } from "react";
import { cx } from "./ui";

/** Accessible tablist with arrow-key navigation. Panels are rendered by the caller. */
export function Tabs<T extends string | number>({
  label,
  items,
  value,
  onChange,
  idPrefix,
  variant = "pill",
}: {
  label: string;
  items: { value: T; label: React.ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  idPrefix: string;
  variant?: "pill" | "big";
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % items.length;
    if (e.key === "ArrowLeft") next = (i - 1 + items.length) % items.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = items.length - 1;
    if (next >= 0) {
      e.preventDefault();
      onChange(items[next].value);
      refs.current[next]?.focus();
    }
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cx(
        "no-scrollbar flex gap-2 overflow-x-auto",
        variant === "big" && "grid grid-cols-2 rounded-2xl bg-surface-2 p-1",
      )}
    >
      {items.map((it, i) => {
        const selected = it.value === value;
        return (
          <button
            key={String(it.value)}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${it.value}`}
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(it.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cx(
              "shrink-0 font-bold transition-colors",
              variant === "pill" &&
                cx(
                  "min-h-11 rounded-full border px-4 text-sm",
                  selected ? "border-brand bg-brand text-brand-fg" : "border-line bg-surface text-ink hover:bg-surface-2",
                ),
              variant === "big" &&
                cx("min-h-12 rounded-xl px-3 text-sm", selected ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink"),
            )}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}
