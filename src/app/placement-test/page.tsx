"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, RotateCcw } from "lucide-react";
import { PLACEMENT_QUESTIONS } from "@/data/curriculum/placement";
import { getLevelInfo } from "@/data/curriculum/levels";
import { scorePlacementTest, type PlacementResult } from "@/lib/learning-logic";
import { useLocale } from "@/components/LocaleProvider";

/**
 * Focused Single-Question Placement Flow:
 * - One question on screen at a time (no giant 12-card wall)
 * - Hides CEFR level tags during the test for honest evaluation
 * - Clean hairline progress bar + conversion CTA on completion
 */
export default function PlacementTestPage() {
  const { locale } = useLocale();
  const [answers, setAnswers] = useState<number[]>(() =>
    PLACEMENT_QUESTIONS.map(() => -1),
  );
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [isSignedIn, setIsSignedIn] = useState<boolean>(false);
  const autoAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAutoAdvance = () => {
    if (autoAdvanceRef.current) {
      clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAutoAdvance();
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: { id: number } | null } | null) => {
        setIsSignedIn(Boolean(data?.user));
      })
      .catch(() => setIsSignedIn(false));
  }, []);

  const total = PLACEMENT_QUESTIONS.length;
  const answeredCount = answers.filter((a) => a >= 0).length;
  const allAnswered = answeredCount === total;
  const firstUnansweredIdx = answers.findIndex((a) => a < 0);
  const currentQ = PLACEMENT_QUESTIONS[currentIdx];

  const handleSubmit = () => {
    const scored = scorePlacementTest(
      answers,
      PLACEMENT_QUESTIONS.map((q) => q.correctIndex),
    );
    setResult(scored);
    if (isSignedIn) {
      fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentLevel: scored.recommendedLevel }),
      }).catch(() => {});
    }
  };

  const handleReset = () => {
    setAnswers(PLACEMENT_QUESTIONS.map(() => -1));
    setCurrentIdx(0);
    setResult(null);
  };

  const recommendedInfo = result ? getLevelInfo(result.recommendedLevel) : null;

  if (result && recommendedInfo) {
    return (
      <div className="mx-auto max-w-2xl space-y-10 pt-4">
        <div className="space-y-4 border-b border-[#e2e7e5] pb-8 text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#0f6b64]">
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {result.score} / {result.total} Correct
            </span>
          </div>
          <h1 className="font-serif text-4xl font-medium text-[#111c1b] sm:text-5xl">
            {locale === "ar"
              ? `مستواك المقترح: ${result.recommendedLevel}`
              : `Recommended Level: ${result.recommendedLevel}`}
          </h1>
          <p className="mx-auto max-w-lg text-sm leading-relaxed text-[#475654]">
            {locale === "ar" ? result.arabicSummary : result.summary}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-3">
            {isSignedIn ? (
              <Link
                href={`/learn/${encodeURIComponent(recommendedInfo.id)}/${encodeURIComponent(recommendedInfo.previewUnitId)}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#0f6b64] px-7 py-3 text-sm font-semibold text-white hover:bg-[#0b534d]"
              >
                <span>
                  {locale === "ar"
                    ? `ابدأ مستوى ${recommendedInfo.id} الآن`
                    : `Start ${recommendedInfo.id} Unit`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href={`/account?next=${encodeURIComponent(`/learn/${recommendedInfo.id}/${recommendedInfo.previewUnitId}`)}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0f6b64] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0b534d]"
                >
                  <Lock className="h-4 w-4" />
                  <span>
                    {locale === "ar"
                      ? `أنشئ حساباً لحفظ مستوى ${recommendedInfo.id} وفتح الـ 36 وحدة`
                      : `Create Free Account to Save ${recommendedInfo.id}`}
                  </span>
                </Link>
                <Link
                  href="/learn/B1/b1-unit-01"
                  className="border-b border-[#111c1b]/30 pb-0.5 text-sm font-semibold text-[#111c1b] hover:border-[#0f6b64] hover:text-[#0f6b64]"
                >
                  {locale === "ar" ? "جرّب درس B1 المجاني" : "Try Free B1 Lesson"}
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#687774] hover:text-[#111c1b]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{locale === "ar" ? "إعادة الاختبار" : "Retake"}</span>
            </button>
          </div>
        </div>

        {/* Review answers neatly as a hairline list */}
        <div className="space-y-4">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#687774]">
            {locale === "ar" ? "مراجعة الإجابات" : "Answer Review"}
          </h2>
          <div className="divide-y divide-[#e2e7e5] border-y border-[#e2e7e5]">
            {PLACEMENT_QUESTIONS.map((q, idx) => {
              const ok = answers[idx] === q.correctIndex;
              return (
                <div key={q.id} className="space-y-1 py-4" dir="ltr">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#111c1b]">
                      {idx + 1}. {q.sentence}
                    </span>
                    <span
                      className={`shrink-0 font-bold ${
                        ok ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {q.options[q.correctIndex]}
                    </span>
                  </div>
                  <p className="text-xs text-[#687774]">{q.explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-10 pt-6">
      <div className="space-y-3">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em] text-[#687774]">
          <span>
            {locale === "ar"
              ? `السؤال ${currentIdx + 1} من ${total}`
              : `Question ${currentIdx + 1} of ${total}`}
          </span>
          <span className="text-[#0f6b64]">
            {Math.round((answeredCount / total) * 100)}%
          </span>
        </div>
        <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#e2e7e5]">
          <div
            className="h-full bg-[#0f6b64] transition-all duration-300"
            style={{ width: `${(answeredCount / total) * 100}%` }}
          />
        </div>
        {/* Clickable question progress dots so skipped questions are obvious & reachable */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1" dir="ltr">
          {PLACEMENT_QUESTIONS.map((q, idx) => {
            const isCurrent = idx === currentIdx;
            const isAnswered = answers[idx] >= 0;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => {
                  clearAutoAdvance();
                  setCurrentIdx(idx);
                }}
                aria-label={`Go to question ${idx + 1}`}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold transition ${
                  isCurrent
                    ? "bg-[#111c1b] text-white"
                    : isAnswered
                      ? "bg-[#eaf4f2] text-[#0f6b64] ring-1 ring-[#bedcd7]"
                      : "bg-white text-[#687774] ring-1 ring-[#e2e7e5] hover:ring-[#0f6b64]"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </div>

      {/* Single focused question — CEFR level intentionally hidden */}
      <div className="space-y-8" dir="ltr">
        <h1 className="font-serif text-2xl font-medium leading-relaxed text-[#111c1b] sm:text-3xl">
          {currentQ.sentence}
        </h1>

        <div className="divide-y divide-[#e2e7e5] border-y border-[#e2e7e5]">
          {currentQ.options.map((option, optIdx) => {
            const selected = answers[currentIdx] === optIdx;
            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  clearAutoAdvance();
                  setAnswers((prev) =>
                    prev.map((val, i) => (i === currentIdx ? optIdx : val)),
                  );
                  if (currentIdx < total - 1) {
                    autoAdvanceRef.current = setTimeout(() => {
                      autoAdvanceRef.current = null;
                      setCurrentIdx((i) => Math.min(total - 1, i + 1));
                    }, 220);
                  }
                }}
                className={`flex w-full items-center justify-between px-3 py-4 text-left text-base transition ${
                  selected
                    ? "bg-[#eaf4f2] font-semibold text-[#0f6b64]"
                    : "text-[#111c1b] hover:bg-[#f3f6f5]"
                }`}
              >
                <span>{option}</span>
                <span
                  className={`h-4 w-4 rounded-full border-2 transition ${
                    selected
                      ? "border-[#0f6b64] bg-[#0f6b64]"
                      : "border-[#c8d0ce]"
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={currentIdx === 0}
          onClick={() => {
            clearAutoAdvance();
            setCurrentIdx((i) => Math.max(0, i - 1));
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#475654] transition hover:text-[#111c1b] disabled:opacity-35"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{locale === "ar" ? "السابق" : "Previous"}</span>
        </button>

        {allAnswered ? (
          <button
            type="button"
            onClick={() => {
              clearAutoAdvance();
              handleSubmit();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#0f6b64] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b534d]"
          >
            <span>{locale === "ar" ? "اعرض مستواي" : "See My Level"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : currentIdx < total - 1 ? (
          <button
            type="button"
            onClick={() => {
              clearAutoAdvance();
              setCurrentIdx((i) => Math.min(total - 1, i + 1));
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111c1b] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0f6b64]"
          >
            <span>{locale === "ar" ? "التالي" : "Next"}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              clearAutoAdvance();
              if (firstUnansweredIdx >= 0) setCurrentIdx(firstUnansweredIdx);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#111c1b] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0f6b64]"
          >
            <span>
              {locale === "ar"
                ? `انتقل للسؤال الناقص (${firstUnansweredIdx + 1}) · ${answeredCount}/${total}`
                : `Go to Q${firstUnansweredIdx + 1} · ${answeredCount}/${total}`}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
