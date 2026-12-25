"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useLocale } from "@/components/LocaleProvider";

interface TourLesson {
  num: string;
  title: string;
  arTitle: string;
  kpis: [string, string, string, string];
  summary: string;
  arSummary: string;
  bullets: string[];
  arBullets: string[];
}

const TOUR_LESSONS: TourLesson[] = [
  {
    num: "01",
    title: "Years vs Months",
    arTitle: "سنوات أم شهور؟",
    kpis: ["Session: 45 min", "Effort: Focused", "System: Fixed", "Result: Same Session"],
    summary:
      "Most learners study randomly for years and stay stuck in passive recognition. A fixed, repeatable system produces measurable speaking results inside the very same study session.",
    arSummary:
      "أغلب المتعلمين يدرسون بعشوائية لسنوات فيبقون في مرحلة الفهم السلبي. النظام الثابت والقابل للتكرار يعطيك نتيجة فعلية في نفس جلسة المذاكرة.",
    bullets: [
      "Input + Output happen in the SAME 45-minute session.",
      "Stop jumping between random YouTube clips and apps.",
      "Track active usage instead of passively rereading notes.",
    ],
    arBullets: [
      "المُدخَل والمُخرَج يحدثان في نفس جلسة الـ 45 دقيقة.",
      "توقّف عن التنقّل العشوائي بين الفيديوهات والتطبيقات.",
      "تتبّع الاستخدام الفعلي للكلمات بدلاً من الحفظ النظري.",
    ],
  },
  {
    num: "02",
    title: "Random vs System",
    arTitle: "العشوائية مقابل النظام",
    kpis: ["Path: A2 → C1", "Books: 12 Total", "Reviews: Every 3", "Habit: Repeatable"],
    summary:
      "Random courses fail because they separate vocabulary, grammar, listening, and speaking. Read to Speak weaves all four inside one unified passage per unit.",
    arSummary:
      "الكورسات العشوائية تفصل بين القراءة والاستماع والمفردات والتحدث، بينما يدمج Read to Speak كل ذلك داخل وحدة واحدة مترابطة.",
    bullets: [
      "2 books per CEFR tier: Core + Continuation.",
      "Review units recycle every 3 units for long-term retention.",
      "Grammar is learned directly in context from the passage.",
    ],
    arBullets: [
      "كتابان لكل مستوى: الجزء الأساسي والتتمة.",
      "وحدة مراجعة بعد كل 3 وحدات لترسيخ المفردات.",
      "القواعد تُفهم من داخل سياق القطعة نفسها.",
    ],
  },
  {
    num: "03",
    title: "Phase 1: Input",
    arTitle: "المرحلة الأولى: المُدخَل",
    kpis: ["1. Listen 3–5x", "2. Shadow 3–5x", "3. Read Aloud", "4. Vocab Study"],
    summary:
      "Never start by reading! Hide the passage first, listen 3–5 times, shadow the speaker's rhythm and stress, then reveal the text and read aloud.",
    arSummary:
      "لا تبدأ بالقراءة أبداً! أخفِ القطعة أولاً، استمع 3–5 مرات، ظلّل إيقاع المتحدث، ثم أظهر النص واقرأه بصوت عالٍ.",
    bullets: [
      "Listen with 0.75x / 1x / 1.25x speed and 1x–5x repeat.",
      "Shadow sentence-by-sentence with built-in repeat pause.",
      "Click any word in the passage to jump audio straight to it.",
    ],
    arBullets: [
      "استمع بسرعة 0.75x أو 1x أو 1.25x مع تكرار حتى 5 مرات.",
      "ظلِّل جملة بجملة مع وقفة تلقائية للترديد.",
      "اضغط على أي كلمة في القطعة لبدء الصوت منها.",
    ],
  },
  {
    num: "04",
    title: "Phase 2: Output",
    arTitle: "المرحلة الثانية: المُخرَج",
    kpis: ["Grid: 15–20 Words", "Rule: 5 Real Uses", "Prompts: 4", "Print: Ready"],
    summary:
      "Knowing a word is passive. A word only becomes Activated once you use it 5 separate times in real speaking or writing inside the Word Tracking Grid.",
    arSummary:
      "معرفة معنى الكلمة لا تكفي. الكلمة لا تصبح مفعّلة إلا بعد استخدامها 5 مرات حقيقية في الكلام أو الكتابة داخل شبكة التتبع.",
    bullets: [
      "Tick 1 box for each real spoken or written use (never tick in advance).",
      "Record your own sentence in the 'Example I used it' column.",
      "Answer the 4 personal speaking prompts aloud.",
    ],
    arBullets: [
      "علّم مربعاً واحداً لكل استخدام حقيقي (لا تعلّم مسبقاً).",
      "اكتب جملتك الخاصة في عمود المثال الذي استخدمته.",
      "أجب عن أسئلة التحدث الأربعة بصوت عالٍ.",
    ],
  },
  {
    num: "05",
    title: "AI Study Partner",
    arTitle: "شريك المذاكرة الذكي",
    kpis: ["Mode: Voice + Text", "Fixes: Grammar", "Upgrade: Natural", "Auto-Credit: On"],
    summary:
      "Your AI teacher & speaking partner listens to your answers, fixes grammar, shows how a native speaker would say it, and automatically credits every target word you use.",
    arSummary:
      "مدربك الذكي يستمع لإجاباتك، يصحح أخطاء القواعد، يقترح صياغة أكثر طبيعية، ويحتسب كلمات الوحدة التي استخدمتها تلقائياً.",
    bullets: [
      "Use the 4 starter prompts to launch any practice session.",
      "Speak via microphone waveform or type your reply.",
      "Works with Gemini/OpenAI or built-in Local Coach Mode.",
    ],
    arBullets: [
      "استخدم الأوامر الأربعة الجاهزة لبدء أي جلسة فوراً.",
      "تحدّث بالميكروفون أو اكتب إجابتك.",
      "يعمل مع Gemini/OpenAI أو بالوضع المحلي المدمج.",
    ],
  },
  {
    num: "06",
    title: "12 Books · A2 → C1",
    arTitle: "12 كتاباً · من A2 إلى C1",
    kpis: ["A2: 20 units", "B1–C1: 24 each", "Grammar: Context", "Generator: ∞"],
    summary:
      "Follow one clear ladder from A2 Foundation all the way to C1 Mastery, plus generate unlimited custom units on any topic you care about.",
    arSummary:
      "اتبع مساراً واحداً واضحاً من A2 حتى C1، مع إمكانية توليد وحدات إضافية غير محدودة حول أي موضوع يهمك.",
    bullets: [
      "A2 (20 units, 20 words/unit) → C1 (24 units, 15 words/unit).",
      "Grammar in Context library linked directly from every unit.",
      "AI Unit Generator creates fresh units anytime.",
    ],
    arBullets: [
      "من A2 (20 وحدة، 20 كلمة) حتى C1 (24 وحدة، 15 كلمة).",
      "مكتبة القواعد في السياق مربوطة مباشرة بكل وحدة.",
      "مولّد الوحدات الذكي ينشئ دروساً جديدة في أي وقت.",
    ],
  },
];

export default function MethodPage() {
  const { locale } = useLocale();
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const active = TOUR_LESSONS[selectedIdx];

  return (
    <div className="space-y-10 pt-2">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e2e7e5] pb-6">
        <div>
          <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0f6b64]">
            {locale === "ar" ? "دليل النظام" : "System Guide"}
          </div>
          <h1 className="mt-1 font-serif text-3xl font-medium tracking-tight text-[#111c1b] sm:text-4xl">
            {locale === "ar" ? "جولة المنهج التفاعلية" : "Interactive Method Tour"}
          </h1>
        </div>
        <Link
          href="/learn/B1/b1-unit-01"
          className="inline-flex items-center gap-2 rounded-full bg-[#0f6b64] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0b534d]"
        >
          <span>{locale === "ar" ? "جرّب الدرس الأول" : "Try B1 Core Unit 01"}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Open Editorial Split (NO nested card boxes) */}
      <div className="grid gap-10 lg:grid-cols-[260px_1fr] lg:gap-16">
        <aside className="divide-y divide-[#e2e7e5] border-y border-[#e2e7e5] lg:border-b-0">
          {TOUR_LESSONS.map((lesson, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={lesson.num}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`flex w-full items-center gap-3.5 py-3.5 text-start text-sm transition ${
                  active
                    ? "font-semibold text-[#0f6b64]"
                    : "font-medium text-[#687774] hover:text-[#111c1b]"
                }`}
              >
                <span className="font-mono text-xs tabular-nums opacity-70">
                  {lesson.num}
                </span>
                <span>{locale === "ar" ? lesson.arTitle : lesson.title}</span>
              </button>
            );
          })}
        </aside>

        <section className="max-w-2xl space-y-7">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0f6b64]">
              Lesson {active.num} of 06
            </div>
            <h2 className="mt-1 font-serif text-3xl font-medium text-[#111c1b]">
              {locale === "ar" ? active.arTitle : active.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475654]">
              {locale === "ar" ? active.arSummary : active.summary}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-y border-[#e2e7e5] py-4 text-xs font-semibold text-[#111c1b] sm:grid-cols-4">
            {active.kpis.map((kpi) => (
              <div key={kpi}>{kpi}</div>
            ))}
          </div>

          <ul className="space-y-3.5">
            {(locale === "ar" ? active.arBullets : active.bullets).map((b) => (
              <li
                key={b}
                className="flex items-start gap-3 text-sm leading-relaxed text-[#111c1b]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0f6b64]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center justify-between border-t border-[#e2e7e5] pt-5">
            <button
              type="button"
              disabled={selectedIdx === 0}
              onClick={() => setSelectedIdx((i) => Math.max(0, i - 1))}
              className="text-sm font-semibold text-[#475654] hover:text-[#111c1b] disabled:opacity-35"
            >
              ← Previous
            </button>
            <button
              type="button"
              onClick={() =>
                setSelectedIdx((i) => (i + 1) % TOUR_LESSONS.length)
              }
              className="rounded-full bg-[#0f6b64] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0b534d]"
            >
              {selectedIdx === TOUR_LESSONS.length - 1 ? "Restart Tour" : "Next Step →"}
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
