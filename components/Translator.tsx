"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeftRight, Languages, Loader2, Mic, MicOff, Send, Sparkles, Square, Trash2, Volume2 } from "lucide-react";
import { PHRASES } from "@/data/phrases";
import { LOCALES, type Locale } from "@/data/types";
import { translate } from "@/lib/ai";
import { LANGUAGE_NAMES, BCP47, useI18n } from "@/lib/i18n";
import { getRecognitionCtor, useRecognitionSupported, useSpeaker, type Recognition } from "@/lib/speech";
import { Button, Card, CardListSkeleton, PageTitle, SelectField, cx } from "./ui";
import { useMounted } from "@/lib/store";
import { toNewUzbek } from "@/lib/uzLatin";

const MAX = 1000;

interface Entry {
  id: string;
  from: Locale;
  to: Locale;
  text: string;
  /** undefined while loading; null when the AI translator is not connected */
  translation?: string | null;
  error?: boolean;
}

let counter = 0;
const newId = () => `m${Date.now()}-${counter++}`;

export function Translator() {
  const mounted = useMounted();
  if (!mounted) return <CardListSkeleton count={3} />;
  return <TranslatorClient />;
}

function TranslatorClient() {
  const { t, locale } = useI18n();
  const [from, setFrom] = useState<Locale>(locale === "en" ? "uz" : "en");
  const [to, setTo] = useState<Locale>(locale === "en" ? "ru" : locale);
  const [text, setText] = useState("");
  const [history, setHistory] = useState<Entry[]>([]);
  const [listening, setListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const recRef = useRef<Recognition | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const micSupported = useRecognitionSupported();
  const speaker = useSpeaker();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [history]);

  useEffect(() => () => recRef.current?.abort(), []);

  const update = (id: string, patch: Partial<Entry>) =>
    setHistory((h) => h.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const send = async (raw = text) => {
    const value = raw.trim().slice(0, MAX);
    if (!value) return;
    const id = newId();
    setHistory((h) => [...h, { id, from, to, text: value }]);
    setText("");
    try {
      const res = await translate({ text: value, from, to });
      update(id, { translation: res.status === "ok" ? res.text : null });
      if (res.status === "ok") speaker.speak(res.text, to, id);
    } catch {
      update(id, { error: true, translation: null });
    }
  };

  const pickPhrase = (pid: string) => {
    const p = PHRASES.find((x) => x.id === pid);
    if (!p) return;
    const id = newId();
    setHistory((h) => [...h, { id, from, to, text: p.text[from], translation: p.text[to] }]);
    speaker.speak(p.text[to], to, id);
  };

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;
    setMicError(null);
    const rec = new Ctor();
    rec.lang = BCP47[from];
    rec.interimResults = true;
    rec.continuous = false;
    const start = text ? `${text} ` : "";
    rec.onresult = (e) => {
      let transcript = "";
      for (let i = 0; i < e.results.length; i++) transcript += e.results[i][0].transcript;
      // Speech engines still output the old Uzbek alphabet
      const heard = from === "uz" ? toNewUzbek(transcript) : transcript;
      setText((start + heard).slice(0, MAX));
    };
    rec.onerror = (e) => {
      setMicError(e.error === "not-allowed" || e.error === "service-not-allowed" ? t("translate.micDenied") : t("translate.micError"));
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setMicError(t("translate.micError"));
    }
  };

  const listenBtn = (id: string, value: string, lang: Locale) => {
    const active = speaker.speakingId === id;
    return (
      <button
        type="button"
        onClick={() => (active ? speaker.stop() : speaker.speak(value, lang, id))}
        className="inline-flex min-h-10 items-center gap-1.5 rounded-xl px-2 text-sm font-bold text-sky-ink hover:bg-surface-2"
        aria-label={`${active ? t("audio.stop") : t("translate.listen")} (${LANGUAGE_NAMES[lang]})`}
      >
        {active ? <Square size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
        {active ? t("audio.stop") : t("translate.listen")}
      </button>
    );
  };

  const langOptions = LOCALES.map((l) => ({ value: l, label: LANGUAGE_NAMES[l] }));

  return (
    <div className="space-y-4">
      <PageTitle title={t("translate.title")} subtitle={t("translate.subtitle")} icon={<Languages size={22} />} />

      <div className="space-y-4 lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:items-start lg:gap-8 lg:space-y-0">
      <div className="space-y-4">
      <Card className="space-y-4">
        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
          <SelectField<Locale> id="tr-from" label={t("translate.from")} value={from} onChange={setFrom} options={langOptions} />
          <button
            type="button"
            onClick={swap}
            aria-label={t("translate.swap")}
            title={t("translate.swap")}
            className="mb-0.5 flex size-12 items-center justify-center rounded-2xl bg-brand text-brand-fg hover:bg-brand-hover"
          >
            <ArrowLeftRight size={20} aria-hidden="true" />
          </button>
          <SelectField<Locale> id="tr-to" label={t("translate.to")} value={to} onChange={setTo} options={langOptions} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
          className="space-y-2"
        >
          <label htmlFor="tr-text" className="block text-sm font-bold text-ink">
            {t("translate.inputLabel")}
          </label>
          <textarea
            id="tr-text"
            lang={from}
            value={text}
            maxLength={MAX}
            rows={3}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return;
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send();
              }
            }}
            placeholder={t("translate.placeholder")}
            aria-describedby="tr-count"
            className="w-full resize-y rounded-2xl border border-line bg-surface p-3 text-base text-fg placeholder:text-muted"
          />
          <div className="flex items-center justify-between gap-2">
            <span id="tr-count" className="text-xs text-muted tabular-nums">
              {t("translate.chars", { n: text.length, max: MAX })}
            </span>
            <div className="flex gap-2">
              {micSupported && (
                <Button
                  variant={listening ? "brand" : "secondary"}
                  onClick={toggleMic}
                  aria-pressed={listening}
                  aria-label={listening ? t("translate.micStop") : t("translate.mic")}
                >
                  {listening ? <MicOff size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
                  <span className="hidden min-[400px]:inline">{listening ? t("translate.micStop") : t("translate.mic")}</span>
                </Button>
              )}
              {text && speaker.supported && listenBtn("input", text, from)}
              <Button type="submit" disabled={!text.trim()}>
                <Send size={18} aria-hidden="true" /> {t("translate.translate")}
              </Button>
            </div>
          </div>
          {listening && (
            <p role="status" className="text-sm font-semibold text-sky-ink">
              {t("translate.listening")}
            </p>
          )}
          {micError && (
            <p role="alert" className="text-sm font-semibold text-danger">
              {micError}
            </p>
          )}
        </form>
      </Card>

      <section aria-labelledby="tr-history" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="tr-history" className="text-lg font-extrabold text-ink">
            {t("translate.history")}
          </h2>
          {history.length > 0 && (
            <Button size="sm" variant="ghost" onClick={() => setHistory([])}>
              <Trash2 size={16} aria-hidden="true" /> {t("translate.clear")}
            </Button>
          )}
        </div>
        <div role="log" aria-live="polite" className="space-y-3 rounded-3xl bg-surface-2/60 p-3">
          {history.length === 0 && <p className="p-3 text-center text-sm text-muted">{t("translate.empty")}</p>}
          {history.map((e) => (
            <div key={e.id} className="space-y-2">
              <div className="ml-auto w-fit max-w-[85%] rounded-3xl rounded-br-lg bg-brand px-4 py-3 text-brand-fg">
                <p className="text-[11px] font-bold uppercase opacity-75">{LANGUAGE_NAMES[e.from]}</p>
                <p lang={e.from} className="whitespace-pre-wrap">{e.text}</p>
              </div>
              <div className="w-fit max-w-[85%] rounded-3xl rounded-bl-lg border border-line bg-surface px-4 py-3">
                <p className="text-[11px] font-bold text-muted uppercase">{LANGUAGE_NAMES[e.to]}</p>
                {e.translation === undefined && (
                  <p className="flex items-center gap-2 text-muted">
                    <Loader2 size={16} className="animate-spin" aria-hidden="true" /> {t("translate.translating")}
                  </p>
                )}
                {typeof e.translation === "string" && (
                  <>
                    <p lang={e.to} className="text-lg font-bold text-ink">{e.translation}</p>
                    {speaker.supported && listenBtn(e.id, e.translation, e.to)}
                  </>
                )}
                {e.translation === null && (
                  <div className={cx("rounded-2xl p-3", e.error ? "bg-danger-soft" : "bg-sky-soft")}>
                    <p className="flex items-center gap-2 font-extrabold text-ink">
                      <Sparkles size={16} className="text-sky-ink" aria-hidden="true" />
                      {e.error ? t("errors.translate") : t("translate.comingSoon")}
                    </p>
                    {!e.error && <p className="mt-1 text-sm text-muted">{t("translate.comingSoonHint")}</p>}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>
      </section>

      </div>

      <section aria-labelledby="tr-phrases" className="space-y-3 lg:sticky lg:top-28">
        <div>
          <h2 id="tr-phrases" className="text-lg font-extrabold text-ink">
            {t("translate.phrases")}
          </h2>
          <p className="text-sm text-muted">{t("translate.phrasesHint", { lang: LANGUAGE_NAMES[to] })}</p>
          {speaker.supported && speaker.voicesLoaded && !speaker.hasVoice(to) && (
            <p role="status" className="mt-2 rounded-2xl bg-gold-soft p-3 text-sm font-semibold text-ink">
              {t("audio.noVoice", { lang: LANGUAGE_NAMES[to] })}
            </p>
          )}
        </div>
        <ul className="grid gap-2 sm:grid-cols-2 lg:max-h-[calc(100dvh-16rem)] lg:grid-cols-1 lg:overflow-y-auto lg:pr-1">
          {PHRASES.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => pickPhrase(p.id)}
                className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-line bg-surface p-3 text-left hover:border-gold"
              >
                <Volume2 size={18} className="shrink-0 text-gold" aria-hidden="true" />
                <span className="min-w-0">
                  <span lang={from} className="block font-bold text-ink">{p.text[from]}</span>
                  <span lang={to} className="block text-sm text-muted">{p.text[to]}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      </div>
    </div>
  );
}
