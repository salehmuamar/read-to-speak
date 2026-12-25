"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Headphones,
  Lightbulb,
  Play,
  RotateCcw,
  Square,
} from "lucide-react";
import type { VocabItem } from "@/types/curriculum";
import {
  buildSentenceHint,
  diffWords,
  evaluateDictogloss,
  splitIntoSentences,
  type DictationResult,
  type DictoglossResult,
} from "@/lib/dictation";
import { speakText, stopSpeech } from "@/lib/speech";
import { useLocale } from "./LocaleProvider";

interface ListenAndTypeProps {
  passage: string[];
  vocabulary: VocabItem[];
}

type PracticeMode = "dictation" | "dictogloss";

const SPEEDS = [0.75, 1, 1.25] as const;

export function ListenAndType({ passage, vocabulary }: ListenAndTypeProps) {
  const { locale } = useLocale();
  const [mode, setMode] = useState<PracticeMode>("dictation");
  const [speed, setSpeed] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Dictation state (sentence-by-sentence)
  const sentences = useMemo(() => splitIntoSentences(passage), [passage]);
  const [sentenceIdx, setSentenceIdx] = useState<number>(0);
  const [typedSentence, setTypedSentence] = useState<string>("");
  const [showHint, setShowHint] = useState<boolean>(false);
  const [showAnswer, setShowAnswer] = useState<boolean>(false);
  const [sentenceResults, setSentenceResults] = useState<
    Record<number, DictationResult>
  >({});

  // Dictogloss state (full passage understanding)
  const [summaryText, setSummaryText] = useState<string>("");
  const [dictoglossResult, setDictoglossResult] =
    useState<DictoglossResult | null>(null);
  const [showOriginalInSummary, setShowOriginalInSummary] =
    useState<boolean>(false);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const currentSentence = sentences[sentenceIdx] ?? "";
  const currentResult = sentenceResults[sentenceIdx] ?? null;

  const avgScore = useMemo(() => {
    const vals = Object.values(sentenceResults);
    if (vals.length === 0) return null;
    const sum = vals.reduce((acc, r) => acc + r.scorePercent, 0);
    return Math.round(sum / vals.length);
  }, [sentenceResults]);

  const handlePlay = (text: string) => {
    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    const ok = speakText(text, speed, {
      onEnd: () => setIsPlaying(false),
      onError: () => setIsPlaying(false),
    });
    if (!ok) setIsPlaying(false);
  };

  const handleCheckSentence = () => {
    if (!typedSentence.trim()) return;
    const res = diffWords(currentSentence, typedSentence);
    setSentenceResults((prev) => ({ ...prev, [sentenceIdx]: res }));
  };

  const handleGoSentence = (nextIdx: number) => {
    stopSpeech();
    setIsPlaying(false);
    setSentenceIdx(nextIdx);
    setTypedSentence("");
    setShowHint(false);
    setShowAnswer(false);
  };

  const handleCheckSummary = () => {
    if (!summaryText.trim()) return;
    setDictoglossResult(evaluateDictogloss(summaryText, vocabulary));
  };

  return (
    <div className="space-y-5 rounded-2xl border border-[#e2e7e5] bg-white p-5 shadow-sm sm:p-6">
      {/* Mode switcher + Speed */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#edf0ef] pb-4">
        <div className="flex gap-1.5 rounded-xl bg-[#f3f6f5] p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setIsPlaying(false);
              setMode("dictation");
            }}
            className={`rounded-lg px-3.5 py-2 transition ${
              mode === "dictation"
                ? "bg-[#111c1b] text-white shadow-xs"
                : "text-[#475654] hover:text-[#111c1b]"
            }`}
          >
            {locale === "ar"
              ? "Dictation · إملاء جملة بجملة"
              : "Dictation · Sentence by Sentence"}
          </button>
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              setIsPlaying(false);
              setMode("dictogloss");
            }}
            className={`rounded-lg px-3.5 py-2 transition ${
              mode === "dictogloss"
                ? "bg-[#111c1b] text-white shadow-xs"
                : "text-[#475654] hover:text-[#111c1b]"
            }`}
          >
            {locale === "ar"
              ? "Dictogloss · اكتب ما فهمته"
              : "Dictogloss · Write What You Understood"}
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-[#687774]">Speed:</span>
          <div className="flex rounded-lg bg-[#f3f6f5] p-0.5">
            {SPEEDS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSpeed(opt)}
                className={`rounded-md px-2.5 py-1 font-semibold transition ${
                  speed === opt
                    ? "bg-white text-[#111c1b] shadow-xs"
                    : "text-[#475654] hover:text-[#111c1b]"
                }`}
              >
                {opt}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Mode 1: Sentence-by-Sentence Dictation */}
      {mode === "dictation" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {sentences.map((_, idx) => {
                const done = sentenceResults[idx];
                const active = idx === sentenceIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleGoSentence(idx)}
                    className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-bold transition ${
                      active
                        ? "border-stone-900 bg-[#111c1b] text-white"
                        : done
                          ? done.scorePercent >= 80
                            ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                            : "border-[#9ec8c1] bg-[#eaf4f2] text-[#0f6b64]"
                          : "border-[#e2e7e5] bg-[#f7f9f8] text-[#475654] hover:border-[#0f6b64]"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {avgScore !== null && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 font-bold text-emerald-800 ring-1 ring-emerald-200">
                {locale === "ar" ? "متوسط الدقة:" : "Avg Score:"} {avgScore}%
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handlePlay(currentSentence)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#111c1b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0f6b64]"
            >
              {isPlaying ? (
                <Square className="h-4 w-4 fill-current" />
              ) : (
                <Play className="h-4 w-4 fill-current" />
              )}
              <span>
                {isPlaying
                  ? locale === "ar"
                    ? "إيقاف"
                    : "Stop"
                  : locale === "ar"
                    ? `استمع للجملة ${sentenceIdx + 1}`
                    : `Play Sentence ${sentenceIdx + 1}`}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowHint((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#9ec8c1] bg-[#eaf4f2] px-3.5 py-2.5 text-xs font-semibold text-[#0f6b64] hover:bg-[#e3f1ef]"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "تلميح" : "Hint"}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowAnswer((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2e7e5] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#475654] hover:bg-[#f7f9f8]"
            >
              {showAnswer ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>
                {showAnswer
                  ? locale === "ar"
                    ? "إخفاء الأصل"
                    : "Hide Answer"
                  : locale === "ar"
                    ? "إظهار الأصل"
                    : "Reveal Answer"}
              </span>
            </button>
          </div>

          {showHint && (
            <div
              className="rounded-xl bg-[#f3f8f7] px-4 py-2.5 font-mono text-sm tracking-wide text-[#111c1b] ring-1 ring-[#bedcd7]"
              dir="ltr"
            >
              {buildSentenceHint(currentSentence)}
            </div>
          )}

          {showAnswer && (
            <div
              className="rounded-xl bg-[#f7f9f8] px-4 py-2.5 text-sm font-medium text-[#1f2d2b] ring-1 ring-[#e2e7e5]"
              dir="ltr"
            >
              {currentSentence}
            </div>
          )}

          <textarea
            value={typedSentence}
            onChange={(e) => setTypedSentence(e.target.value)}
            rows={3}
            dir="ltr"
            placeholder="Type exactly what you hear..."
            className="w-full rounded-xl border border-[#d3dcd9] bg-[#f7f9f8] p-3.5 text-sm text-[#111c1b] focus:border-[#0f6b64] focus:bg-white focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!typedSentence.trim()}
                onClick={handleCheckSentence}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:opacity-40"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{locale === "ar" ? "تحقّق والسكور" : "Check Answer"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTypedSentence("");
                  setSentenceResults((prev) => {
                    const copy = { ...prev };
                    delete copy[sentenceIdx];
                    return copy;
                  });
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#d3dcd9] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#475654] hover:bg-[#f7f9f8]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{locale === "ar" ? "إعادة" : "Retry"}</span>
              </button>
            </div>

            {sentenceIdx < sentences.length - 1 && (
              <button
                type="button"
                onClick={() => handleGoSentence(sentenceIdx + 1)}
                className="rounded-xl bg-[#111c1b] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0f6b64]"
              >
                {locale === "ar" ? "الجملة التالية ←" : "Next Sentence →"}
              </button>
            )}
          </div>

          {currentResult && (
            <div className="space-y-3 rounded-2xl border border-[#e2e7e5] bg-[#fbfbf9] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-lg font-bold text-[#111c1b]">
                  Score:{" "}
                  <span
                    className={
                      currentResult.scorePercent >= 80
                        ? "text-emerald-700"
                        : currentResult.scorePercent >= 50
                          ? "text-[#0f6b64]"
                          : "text-rose-700"
                    }
                  >
                    {currentResult.scorePercent}%
                  </span>
                </div>
                <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-emerald-800">
                    ✓ {currentResult.correctCount} correct
                  </span>
                  <span className="rounded-full bg-[#e3f1ef] px-2.5 py-0.5 text-[#0f6b64]">
                    ~ {currentResult.typoCount} typo
                  </span>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-rose-800">
                    - {currentResult.missingCount} missing
                  </span>
                  <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-[#475654]">
                    + {currentResult.extraCount} extra
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 text-sm" dir="ltr">
                {currentResult.tokens.map((tok, i) => {
                  if (tok.status === "correct") {
                    return (
                      <span
                        key={i}
                        className="rounded-md bg-emerald-100 px-2 py-0.5 font-medium text-emerald-900"
                      >
                        {tok.expected}
                      </span>
                    );
                  }
                  if (tok.status === "typo") {
                    return (
                      <span
                        key={i}
                        title={`Expected: ${tok.expected}`}
                        className="rounded-md bg-[#e3f1ef] px-2 py-0.5 font-medium text-[#111c1b] ring-1 ring-amber-300"
                      >
                        <span className="line-through opacity-60">
                          {tok.actual}
                        </span>{" "}
                        <strong>{tok.expected}</strong>
                      </span>
                    );
                  }
                  if (tok.status === "missing") {
                    return (
                      <span
                        key={i}
                        className="rounded-md border border-dashed border-rose-400 bg-rose-50 px-2 py-0.5 font-semibold text-rose-800"
                      >
                        {tok.expected}
                      </span>
                    );
                  }
                  return (
                    <span
                      key={i}
                      className="rounded-md bg-rose-100 px-2 py-0.5 text-rose-700 line-through"
                    >
                      {tok.actual}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode 2: Dictogloss (Write What You Understood) */}
      {mode === "dictogloss" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#bedcd7] bg-[#eaf4f2]/70 p-4 text-xs text-sky-950">
            <div className="flex items-start gap-2.5">
              <Headphones className="mt-0.5 h-4 w-4 shrink-0 text-[#0f6b64]" />
              <p>
                {locale === "ar"
                  ? "استمع للقطعة كاملة واكتب بأسلوبك ما فهمته مع أكبر عدد ممكن من كلمات الوحدة، ثم قارن تغطيتك بالنص الأصلي."
                  : "Listen to the full passage and write what you understood in your own words, trying to capture key ideas and target vocabulary."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handlePlay(passage.join(" "))}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#111c1b] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0f6b64]"
            >
              {isPlaying ? (
                <Square className="h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
              <span>{isPlaying ? "Stop" : "Play Full Passage"}</span>
            </button>
          </div>

          <textarea
            value={summaryText}
            onChange={(e) => setSummaryText(e.target.value)}
            rows={5}
            dir="ltr"
            placeholder="Write what you understood from the passage in your own words..."
            className="w-full rounded-xl border border-[#d3dcd9] bg-[#f7f9f8] p-4 text-sm leading-relaxed text-[#111c1b] focus:border-[#0f6b64] focus:bg-white focus:outline-none"
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!summaryText.trim()}
              onClick={handleCheckSummary}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-40"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{locale === "ar" ? "قارن واحسب السكور" : "Compare & Score"}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowOriginalInSummary((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d3dcd9] bg-white px-4 py-2.5 text-xs font-semibold text-[#475654] hover:bg-[#f7f9f8]"
            >
              {showOriginalInSummary ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
              <span>
                {showOriginalInSummary ? "Hide Original" : "Compare with Original"}
              </span>
            </button>
          </div>

          {dictoglossResult && (
            <div className="space-y-4 rounded-2xl border border-[#e2e7e5] bg-[#fbfbf9] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-lg font-bold text-[#111c1b]">
                  Key Word Coverage:{" "}
                  <span className="text-emerald-700">
                    {dictoglossResult.coveragePercent}%
                  </span>
                </div>
                <span className="text-xs font-semibold text-[#475654]">
                  {dictoglossResult.matchedWords.length} / {vocabulary.length}{" "}
                  target words · {dictoglossResult.wordCount} words written
                </span>
              </div>

              {dictoglossResult.matchedWords.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-emerald-800">
                    ✓ Words you captured
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5" dir="ltr">
                    {dictoglossResult.matchedWords.map((w) => (
                      <span
                        key={w}
                        className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {dictoglossResult.missedWords.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-rose-800">
                    Words to notice next time
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5" dir="ltr">
                    {dictoglossResult.missedWords.map((w) => (
                      <span
                        key={w}
                        className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-800 ring-1 ring-rose-200"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {showOriginalInSummary && (
            <div className="grid gap-4 md:grid-cols-2" dir="ltr">
              <div className="rounded-xl border border-[#e2e7e5] bg-[#f7f9f8] p-4 text-xs leading-relaxed text-[#1f2d2b]">
                <div className="mb-1.5 font-bold uppercase tracking-wider text-[#687774]">
                  Your Version
                </div>
                <p>{summaryText || "—"}</p>
              </div>
              <div className="rounded-xl border border-[#bedcd7] bg-[#f3f8f7] p-4 text-xs leading-relaxed text-[#1f2d2b]">
                <div className="mb-1.5 font-bold uppercase tracking-wider text-[#0f6b64]">
                  Original Passage
                </div>
                <div className="space-y-1.5">
                  {passage.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
