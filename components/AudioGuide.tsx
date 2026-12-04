"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Headphones, Square, Volume2, X } from "lucide-react";
import { LOCALES, type Locale } from "@/data/types";
import { getAudioGuide, type AudioGuide as Guide } from "@/lib/ai";
import { LANGUAGE_NAMES, tx, useI18n, type LocalizedText } from "@/lib/i18n";
import { useSpeaker } from "@/lib/speech";
import { Button, ErrorBox, SelectField, Skeleton } from "./ui";

export type AudioSource =
  | { placeId: string; title: LocalizedText }
  | { title: LocalizedText; text: LocalizedText };

interface Props {
  source: AudioSource | null;
  initialLang: Locale;
  onClose: () => void;
}

/** Modal audio guide: shows the text and reads it with speechSynthesis. */
export function AudioGuideDialog({ source, initialLang, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = source !== null;

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="audio-guide-title"
      className="m-auto w-[min(36rem,calc(100vw-1.5rem))] max-h-[85dvh] rounded-3xl border border-line bg-surface p-0 text-fg shadow-card"
    >
      {source && (
        <GuideBody
          key={"placeId" in source ? source.placeId : tx(source.title, "en")}
          source={source}
          initialLang={initialLang}
          onClose={onClose}
        />
      )}
    </dialog>
  );
}

function GuideBody({ source, initialLang, onClose }: { source: AudioSource; initialLang: Locale; onClose: () => void }) {
  const { t } = useI18n();
  const [lang, setLang] = useState<Locale>(initialLang);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; guide?: Guide; error?: boolean } | null>(null);
  const speaker = useSpeaker();
  const placeId = "placeId" in source ? source.placeId : null;
  const reqKey = `${placeId}:${lang}:${attempt}`;

  useEffect(() => {
    if (!placeId) return;
    let cancelled = false;
    getAudioGuide({ placeId, lang })
      .then((guide) => !cancelled && setResult({ key: reqKey, guide }))
      .catch(() => !cancelled && setResult({ key: reqKey, error: true }));
    return () => {
      cancelled = true;
    };
  }, [placeId, lang, reqKey]);

  const loading = placeId !== null && result?.key !== reqKey;
  const title = tx(source.title, lang);
  const text = placeId ? (result?.key === reqKey ? result.guide?.text : undefined) : tx((source as { text: LocalizedText }).text, lang);
  const error = placeId !== null && result?.key === reqKey && result.error;
  const speaking = speaker.speakingId === "guide";
  const noVoice = speaker.supported && speaker.voicesLoaded && !speaker.hasVoice(lang);
  const alternatives = LOCALES.filter((l) => l !== lang && speaker.hasVoice(l));

  return (
    <div className="flex max-h-[85dvh] flex-col">
      <div className="flex items-start justify-between gap-3 border-b border-line p-4">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gold text-gold-ink">
            <Headphones size={22} />
          </span>
          <div>
            <p className="text-xs font-bold tracking-wide text-muted uppercase">{t("audio.title")}</p>
            <h2 id="audio-guide-title" className="text-lg font-extrabold text-ink">
              {title}
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t("common.close")}
          className="flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-surface-2"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-4 overflow-y-auto p-4">
        <SelectField
          id="audio-lang"
          label={t("audio.language")}
          value={lang}
          options={LOCALES.map((l) => ({ value: l, label: LANGUAGE_NAMES[l] }))}
          onChange={(l) => {
            speaker.stop();
            setLang(l);
          }}
        />

        {!speaker.supported && (
          <p role="status" className="rounded-2xl bg-gold-soft p-3 text-sm font-semibold">
            {t("audio.unsupported")}
          </p>
        )}
        {noVoice && (
          <div role="status" className="rounded-2xl bg-gold-soft p-3 text-sm">
            <p className="flex items-start gap-2 font-semibold">
              <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              {t("audio.noVoice", { lang: LANGUAGE_NAMES[lang] })}
            </p>
            {alternatives.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="w-full text-muted">{t("audio.tryOther")}</span>
                {alternatives.map((l) => (
                  <Button
                    key={l}
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      speaker.stop();
                      setLang(l);
                    }}
                  >
                    {LANGUAGE_NAMES[l]}
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        {loading && (
          <div role="status" aria-live="polite" className="space-y-2">
            <span className="sr-only">{t("common.loading")}</span>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        )}
        {error && <ErrorBox message={t("errors.audio")} onRetry={() => setAttempt((a) => a + 1)} />}
        {text && (
          <p lang={lang} className="text-base leading-relaxed whitespace-pre-line">
            {text}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-line p-4">
        <Button
          size="lg"
          disabled={!text || !speaker.supported}
          onClick={() => text && speaker.speak(text, lang, "guide")}
          aria-pressed={speaking}
        >
          <Volume2 size={20} aria-hidden="true" /> {t("audio.play")}
        </Button>
        <Button size="lg" variant="secondary" disabled={!speaking} onClick={speaker.stop}>
          <Square size={18} aria-hidden="true" /> {t("audio.stop")}
        </Button>
      </div>
    </div>
  );
}
