"use client";

import { BookOpen, AlertTriangle, CheckCircle2 } from "lucide-react";
import { GRAMMAR_LESSONS } from "@/data/curriculum/grammar";
import { useLocale } from "@/components/LocaleProvider";

export default function GrammarPage() {
  const { locale } = useLocale();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#111c1b]">
          {locale === "ar"
            ? "القواعد في السياق (Grammar in Context)"
            : "Grammar in Context Library"}
        </h1>
        <p className="mt-1 text-sm text-[#475654]">
          {locale === "ar"
            ? "قواعد اللغة مشروحة من داخل القطع والمحادثات الواقعية بدلاً من الحفظ الجاف."
            : "Grammar structures extracted straight from reading passages so you actually use them when speaking."}
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {GRAMMAR_LESSONS.map((lesson) => (
          <article
            key={lesson.id}
            id={lesson.id}
            className="flex flex-col justify-between rounded-2xl border border-[#e2e7e5] bg-white p-5 shadow-sm scroll-mt-24"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-[#0f6b64]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Book {lesson.bookNumber} · {lesson.level}</span>
                </span>
              </div>

              <h2 className="text-lg font-bold text-[#111c1b]">
                {locale === "ar" ? lesson.arabicTitle : lesson.title}
              </h2>
              <p className="text-sm leading-relaxed text-[#475654]">
                {locale === "ar" ? lesson.arabicSummary : lesson.summary}
              </p>

              <div
                className="rounded-xl bg-[#111c1b] px-3.5 py-2.5 font-mono text-xs text-[#cce9e4]"
                dir="ltr"
              >
                {lesson.pattern}
              </div>

              <div className="space-y-2" dir="ltr">
                {lesson.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-[#edf0ef] bg-[#f7f9f8] p-3 text-xs"
                  >
                    <p className="font-semibold text-[#111c1b]">{ex.sentence}</p>
                    <p className="mt-0.5 text-[#687774]">{ex.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-[#edf0ef] pt-4 text-xs" dir="ltr">
              <div className="flex items-start gap-2 text-rose-800">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  <strong>Avoid:</strong> {lesson.commonMistake.wrong}
                </span>
              </div>
              <div className="flex items-start gap-2 text-emerald-800">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  <strong>Better:</strong> {lesson.commonMistake.right}
                </span>
              </div>
              <p className="text-[#687774]">{lesson.commonMistake.tip}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
