"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Lock, RotateCcw } from "lucide-react";
import { PLACEMENT_QUESTIONS } from "@/data/curriculum/placement";
import { getLevelInfo } from "@/data/curriculum/levels";
import { scorePlacementTest, type PlacementResult } from "@/lib/learning-logic";
import { useLocale } from "@/components/LocaleProvider";

export default function PlacementTestPage() {
  const { locale } = useLocale();
  const [answers, setAnswers] = useState<number[]>(() =>
    PLACEMENT_QUESTIONS.map(() => -1),
  );
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [isSignedIn, setIsSignedIn] = useState<boolean>(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: { id: number } | null } | null) => {
        setIsSignedIn(Boolean(data?.user));
      })
      .catch(() => {
        setIsSignedIn(false);
      });
  }, []);

  const allAnswered = answers.every((a) => a >= 0);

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
      }).catch(() => {
        // Non-fatal preference update
      });
    }
  };

  const handleReset = () => {
    setAnswers(PLACEMENT_QUESTIONS.map(() => -1));
    setResult(null);
  };

  const recommendedInfo = result ? getLevelInfo(result.recommendedLevel) : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111c1b]">
          {locale === "ar"
            ? "اختبار تحديد المستوى (A2 → C1)"
            : "Vocabulary Placement Test (A2 → C1)"}
        </h1>
        <p className="mt-1 text-sm text-[#475654]">
          {locale === "ar"
            ? "اختر الكلمة الأنسب للسياق في كل جملة لتحديد أفضل نقطة بداية لك."
            : "Choose the word that fits each context best to find your recommended starting tier."}
        </p>
      </div>

      {result && recommendedInfo && (
        <section className="rounded-3xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            <span>
              Score: {result.score} / {result.total}
            </span>
          </div>
          <h2 className="mt-2 text-2xl font-bold text-[#111c1b]">
            Recommended Level: {result.recommendedLevel}
          </h2>
          <p className="mt-1 text-sm text-[#475654]">
            {locale === "ar" ? result.arabicSummary : result.summary}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {isSignedIn ? (
              <Link
                href={`/learn/${encodeURIComponent(recommendedInfo.id)}/${encodeURIComponent(recommendedInfo.previewUnitId)}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#111c1b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0f6b64]"
              >
                <span>
                  {locale === "ar"
                    ? `ابدأ مستوى ${recommendedInfo.id} الآن`
                    : `Start ${recommendedInfo.id} Unit Now`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href={`/account?next=${encodeURIComponent(`/learn/${recommendedInfo.id}/${recommendedInfo.previewUnitId}`)}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#111c1b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0f6b64]"
                >
                  <Lock className="h-4 w-4 text-[#cce9e4]" />
                  <span>
                    {locale === "ar"
                      ? `أنشئ حساباً مجانياً لحفظ مستوى ${recommendedInfo.id} وفتح الـ 36 وحدة`
                      : `Create Free Account to Save ${recommendedInfo.id} & Unlock All 36 Units`}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/learn/B1/b1-unit-01"
                  className="inline-flex items-center gap-2 rounded-xl border border-emerald-600 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-100"
                >
                  <span>
                    {locale === "ar"
                      ? "جرّب الدرس التجريبي المجاني (B1)"
                      : "Try Free Sample Lesson (B1)"}
                  </span>
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d3dcd9] bg-white px-4 py-2.5 text-sm font-semibold text-[#475654] hover:bg-[#f7f9f8]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{locale === "ar" ? "إعادة الاختبار" : "Retake Test"}</span>
            </button>
          </div>
        </section>
      )}

      <div className="space-y-4">
        {PLACEMENT_QUESTIONS.map((q, qIdx) => (
          <div
            key={q.id}
            className="rounded-2xl border border-[#e2e7e5] bg-white p-5 shadow-sm"
            dir="ltr"
          >
            <div className="flex items-center justify-between text-xs font-bold text-[#84928f]">
              <span>Question {qIdx + 1} of {PLACEMENT_QUESTIONS.length}</span>
              <span className="rounded bg-[#f3f6f5] px-2 py-0.5 text-[#475654]">
                {q.level}
              </span>
            </div>
            <p className="mt-2 text-base font-medium text-[#111c1b]">
              {q.sentence}
            </p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((option, optIdx) => {
                const selected = answers[qIdx] === optIdx;
                const isCorrect = result && optIdx === q.correctIndex;
                const isWrongSelected =
                  result && selected && optIdx !== q.correctIndex;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={Boolean(result)}
                    onClick={() =>
                      setAnswers((prev) =>
                        prev.map((val, i) => (i === qIdx ? optIdx : val)),
                      )
                    }
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${
                      isCorrect
                        ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                        : isWrongSelected
                          ? "border-rose-500 bg-rose-50 text-rose-900"
                          : selected
                            ? "border-stone-900 bg-[#111c1b] text-white"
                            : "border-[#e2e7e5] bg-[#f7f9f8] text-[#1f2d2b] hover:border-[#0f6b64]"
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {result && (
              <p className="mt-2.5 text-xs text-[#475654]">{q.explanation}</p>
            )}
          </div>
        ))}
      </div>

      {!result && (
        <div className="flex justify-end">
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="rounded-xl bg-[#0f6b64] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0b534d] disabled:opacity-40"
          >
            {allAnswered
              ? "See My Level"
              : `Answer all questions (${answers.filter((a) => a >= 0).length}/${PLACEMENT_QUESTIONS.length})`}
          </button>
        </div>
      )}
    </div>
  );
}
