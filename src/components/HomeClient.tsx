"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Headphones, MessageSquare, Repeat } from "lucide-react";
import { CEFR_LEVELS } from "@/data/curriculum/levels";
import type { CefrLevel, UnitData } from "@/types/curriculum";
import { useLocale } from "./LocaleProvider";

interface HomeClientProps {
  units: UnitData[];
}

const LEVEL_OUTCOMES: Record<
  CefrLevel,
  { arTitle: string; enTitle: string; arOut: string; enOut: string; arLoad: string; enLoad: string }
> = {
  A2: {
    arTitle: "الأساسيات اليومية",
    enTitle: "Daily Foundations",
    arLoad: "20 كلمة / وحدة · قصص قصيرة ومباشرة",
    enLoad: "20 words / unit · short everyday stories",
    arOut: "تقديم نفسك، روتينك، السفر والتسوّق بثقة.",
    enOut: "Handle introductions, routines, travel & shopping smoothly.",
  },
  B1: {
    arTitle: "النواة العملية",
    enTitle: "Core Fluency",
    arLoad: "15 كلمة / وحدة · مواقف حياة وعمل",
    enLoad: "15 words / unit · real-life & work contexts",
    arOut: "سرد التجارب وإبداء الرأي وربط الأفكار بجمل طبيعية.",
    enOut: "Share stories, express opinions & connect ideas naturally.",
  },
  "B1+": {
    arTitle: "جسر الطلاقة",
    enTitle: "Fluency Bridge",
    arLoad: "15 كلمة / وحدة · نصوص أطول وإيقاع أسرع",
    enLoad: "15 words / unit · longer passages & faster flow",
    arOut: "الانتقال من جمل بسيطة إلى حوارات متماسكة ومقنعة.",
    enOut: "Move from simple sentences to cohesive discussions.",
  },
  B2: {
    arTitle: "الإتقان المهني",
    enTitle: "Professional Communication",
    arLoad: "15 كلمة / وحدة · مقالات عمل ومناقشات",
    enLoad: "15 words / unit · workplace & opinion essays",
    arOut: "إدارة الاجتماعات والمقابلات وبناء الحجج بوضوح.",
    enOut: "Lead meetings, interviews & structured arguments clearly.",
  },
  "B2+": {
    arTitle: "ما قبل المتقدّم",
    enTitle: "Upper-Advanced Bridge",
    arLoad: "15 كلمة / وحدة · تعابير دقيقة ونبرات أسلوبية",
    enLoad: "15 words / unit · nuanced idioms & tone control",
    arOut: "التعبير بدقة عالية في التفاوض والمواقف الحساسة.",
    enOut: "Express subtle tone, negotiation & complex reasoning.",
  },
  C1: {
    arTitle: "الطلاقة الكاملة",
    enTitle: "Executive Mastery",
    arLoad: "15 كلمة / وحدة · نصوص فكرية وبلاغية متقدمة",
    enLoad: "15 words / unit · analytical & rhetorical texts",
    arOut: "تحدّث عفوي ومؤثّر بأسلوب يقارب الناطقين الأصليين.",
    enOut: "Speak spontaneously with precision and near-native flow.",
  },
};

export function HomeClient({ units }: HomeClientProps) {
  const { locale } = useLocale();
  const [selectedLevel, setSelectedLevel] = useState<CefrLevel>("B1");

  const activeLevelInfo =
    CEFR_LEVELS.find((l) => l.id === selectedLevel) ?? CEFR_LEVELS[1];
  const levelUnits = units.filter((u) => u.level === selectedLevel);
  const customUnits = units.filter((u) => u.isCustom);
  const regularUnits = levelUnits.filter((u) => u.track !== "review");
  const reviewUnits = levelUnits.filter((u) => u.track === "review");
  const outcome = LEVEL_OUTCOMES[selectedLevel];

  return (
    <div className="space-y-20">
      {/* 1. OPEN EDITORIAL HERO (Zero outer card wrapper, crisp focus, 1 primary + 1 secondary action) */}
      <section className="grid items-end gap-10 border-b border-[#e2e7e5] pb-14 pt-6 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16 lg:pb-16 lg:pt-10">
        <div className="space-y-7">
          <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#0f6b64]">
            {locale === "ar"
              ? "مساحة القراءة والتحدّث · A2 إلى C1"
              : "Reading & Voice Studio · A2 to C1"}
          </div>

          <h1 className="font-serif text-[2.75rem] font-medium leading-[1.06] tracking-[-0.025em] text-[#111c1b] sm:text-6xl lg:text-[4.25rem]">
            {locale === "ar" ? (
              <>
                حوّل ما تقرؤه إلى{" "}
                <span className="italic text-[#0f6b64]">لغة تنطقها بثقة.</span>
              </>
            ) : (
              <>
                Turn what you read into{" "}
                <span className="italic text-[#0f6b64]">fluent speech.</span>
              </>
            )}
          </h1>

          {/* Clear single sentence value prop (fixed RTL punctuation!) */}
          <p className="max-w-xl text-base leading-relaxed text-[#475654] sm:text-[17px]">
            {locale === "ar"
              ? "للطلاب والمهنيين العرب الذين يفهمون الإنجليزية ويصعب عليهم الكلام: جلسة يومية هادئة مدتها 45 دقيقة تجمع الاستماع والقراءة والتحدّث."
              : "For Arabic-speaking learners who understand English but hesitate to speak: a calm 45-minute daily session combining listening, reading, and active speaking."}
          </p>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <Link
              href="/learn/B1/b1-unit-01"
              className="inline-flex items-center gap-2.5 rounded-full bg-[#0f6b64] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0b534d]"
            >
              <span>
                {locale === "ar"
                  ? "جرّب الدرس الأول مجاناً (B1)"
                  : "Try Free Lesson (B1)"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/placement-test"
              className="inline-flex items-center gap-1.5 border-b border-[#111c1b]/30 pb-0.5 text-sm font-semibold text-[#111c1b] transition hover:border-[#0f6b64] hover:text-[#0f6b64]"
            >
              <span>
                {locale === "ar" ? "اختبر مستواك مجاناً" : "Take Placement Test"}
              </span>
            </Link>
          </div>
        </div>

        {/* Minimal Editorial Fact Column (replaces static mockup box) */}
        <div className="border-t border-[#e2e7e5] pt-6 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-0">
          <dl className="grid grid-cols-3 gap-6 lg:grid-cols-1 lg:gap-7">
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#687774]">
                {locale === "ar" ? "المدة اليومية" : "Daily Rhythm"}
              </dt>
              <dd className="mt-1 font-serif text-3xl font-medium text-[#111c1b] lg:text-4xl">
                45 min
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#687774]">
                {locale === "ar" ? "الوحدات المتاحة" : "Original Units"}
              </dt>
              <dd className="mt-1 font-serif text-3xl font-medium text-[#111c1b] lg:text-4xl">
                {units.length}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#687774]">
                {locale === "ar" ? "المستويات" : "CEFR Ladder"}
              </dt>
              <dd className="mt-1 font-serif text-3xl font-medium text-[#0f6b64] lg:text-4xl">
                A2 → C1
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* 2. UNIFIED CEFR SWITCHER + EDITORIAL SYLLABUS LEDGER (Eliminates nested cards, orphan slots & duplicate tier grid!) */}
      <section className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h2 className="font-serif text-3xl font-medium tracking-tight text-[#111c1b] sm:text-4xl">
              {locale === "ar" ? "المنهج الكامل" : "Curriculum Syllabus"}
            </h2>
            <p className="mt-1.5 text-sm text-[#687774]">
              {locale === "ar"
                ? "اختر مستواك لعرض الوحدات ونتيجة كل مرحلة."
                : "Select a tier to inspect its units, load, and speaking outcome."}
            </p>
          </div>

          {/* Hairline Tab Rail (no heavy pill box) */}
          <div className="flex flex-wrap items-center gap-5 border-b border-[#e2e7e5]">
            {CEFR_LEVELS.map((lvl) => {
              const active = lvl.id === selectedLevel;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  onClick={() => setSelectedLevel(lvl.id)}
                  className={`relative pb-2.5 text-sm font-semibold transition ${
                    active
                      ? "text-[#0f6b64]"
                      : "text-[#687774] hover:text-[#111c1b]"
                  }`}
                >
                  <span>{lvl.id}</span>
                  {active && (
                    <span className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#0f6b64]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Single-line Level Outcome Strip */}
        <div className="grid gap-4 border-y border-[#e2e7e5] bg-[#f3f6f5]/60 px-4 py-5 sm:grid-cols-3 sm:px-6">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#0f6b64]">
              {selectedLevel} · {locale === "ar" ? outcome.arTitle : outcome.enTitle}
            </div>
            <div className="mt-1 text-sm font-medium text-[#111c1b]">
              {locale === "ar" ? activeLevelInfo.arabicName : activeLevelInfo.name}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#687774]">
              {locale === "ar" ? "الحجم والنصوص" : "Unit Load"}
            </div>
            <div className="mt-1 text-sm text-[#475654]">
              {locale === "ar" ? outcome.arLoad : outcome.enLoad}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#687774]">
              {locale === "ar" ? "النتيجة في التحدّث" : "Speaking Outcome"}
            </div>
            <div className="mt-1 text-sm text-[#475654]">
              {locale === "ar" ? outcome.arOut : outcome.enOut}
            </div>
          </div>
        </div>

        {/* Typographic Unit Ledger (ZERO empty orphan slots!) */}
        <div className="divide-y divide-[#e2e7e5] border-b border-[#e2e7e5]">
          {regularUnits.map((unit) => (
            <Link
              key={unit.id}
              href={`/learn/${encodeURIComponent(unit.level)}/${encodeURIComponent(unit.id)}`}
              className="group grid grid-cols-[52px_1fr_auto] items-center gap-4 py-5 transition hover:bg-[#f3f6f5]/60 sm:grid-cols-[72px_1.3fr_1fr_auto] sm:px-4"
            >
              <span className="font-serif text-2xl font-medium tabular-nums text-[#84928f] transition group-hover:text-[#0f6b64]">
                {unit.label}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-xl font-medium text-[#111c1b] group-hover:text-[#0f6b64]">
                    {unit.title}
                  </h3>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#687774]">
                    · {unit.topic}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#687774]">
                  {unit.passage[0]}
                </p>
              </div>
              <div className="hidden text-xs text-[#475654] sm:block">
                <span className="font-semibold text-[#687774]">
                  {locale === "ar" ? "القواعد: " : "Grammar: "}
                </span>
                {locale === "ar" ? unit.grammarFocus.arabicTitle : unit.grammarFocus.title}
              </div>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e2e7e5] text-[#475654] transition group-hover:border-[#0f6b64] group-hover:bg-[#0f6b64] group-hover:text-white">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}

          {reviewUnits.map((rev) => (
            <Link
              key={rev.id}
              href={`/learn/${encodeURIComponent(rev.level)}/${encodeURIComponent(rev.id)}`}
              className="group grid grid-cols-[52px_1fr_auto] items-center gap-4 bg-[#eaf4f2]/70 py-5 transition hover:bg-[#e1f0ed] sm:grid-cols-[72px_1.3fr_1fr_auto] sm:px-4"
            >
              <span className="font-serif text-xl font-bold text-[#0f6b64]">
                {rev.label}
              </span>
              <div className="min-w-0">
                <h3 className="font-serif text-xl font-medium text-[#111c1b]">
                  {rev.title}
                </h3>
                <p className="mt-0.5 text-xs text-[#0f6b64]">
                  {locale === "ar"
                    ? "مراجعة شاملة تدمج مفردات المستوى في سياق واحد"
                    : "Consolidation unit recycling the tier's core vocabulary"}
                </p>
              </div>
              <div className="hidden text-xs font-semibold text-[#0f6b64] sm:block">
                {locale === "ar" ? "وحدة مراجعة" : "Review Checkpoint"}
              </div>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#0f6b64] text-white transition group-hover:bg-[#0b534d]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>

        {customUnits.length > 0 && (
          <div className="pt-2">
            <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#687774]">
              {locale === "ar" ? "وحداتك المولّدة بالذكاء الاصطناعي" : "Your AI-Generated Units"}
            </div>
            <div className="divide-y divide-[#e2e7e5] border-y border-[#e2e7e5]">
              {customUnits.map((cu) => (
                <Link
                  key={cu.id}
                  href={`/learn/${encodeURIComponent(cu.level)}/${encodeURIComponent(cu.id)}`}
                  className="flex items-center justify-between gap-4 py-3.5 text-sm transition hover:bg-[#f3f6f5]/60 sm:px-3"
                >
                  <div>
                    <span className="font-semibold text-[#0f6b64]">{cu.level}</span>
                    <span className="mx-2 text-[#c8d0ce]">·</span>
                    <span className="font-medium text-[#111c1b]">{cu.title}</span>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#687774]" />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 3. OPEN 3-STEP METHODOLOGY STRIP (Zero boxed cards, pure editorial balance) */}
      <section className="grid gap-10 border-t border-[#e2e7e5] pt-12 md:grid-cols-3 md:gap-12">
        {[
          {
            icon: Headphones,
            step: "01 · INPUT",
            title: locale === "ar" ? "اسمع أولاً، اقرأ لاحقاً" : "Listen first, read second",
            desc:
              locale === "ar"
                ? "استمع للقطعة المخفية مع صوت Neural HD ثم فعّل التظليل الصوتي `Shadow Mode` وتابع الكلمة بكلمة."
                : "Start with the passage hidden, shadow natural rhythm with Neural HD audio, then reveal the text with exact word sync.",
          },
          {
            icon: MessageSquare,
            step: "02 · OUTPUT",
            title: locale === "ar" ? "فعّل كل كلمة 5 مرات" : "Activate every word 5×",
            desc:
              locale === "ar"
                ? "استخدم شبكة التتبّع، تمارين Listen & Type، وأسئلة التحدث الأربعة مع شريك الذكاء الاصطناعي."
                : "Move words from passive memory into active speech via the 5-Use Grid, Dictation, Speaking Prompts, and AI Coach.",
          },
          {
            icon: Repeat,
            step: "03 · REVIEW",
            title: locale === "ar" ? "ثبّت ما تعلّمته" : "Consolidate for good",
            desc:
              locale === "ar"
                ? "كل مستوى يضم وحدة مراجعة مخصّصة، ودروس قواعد مرتبطة بالسياق، وورقة طباعة A4."
                : "Every CEFR tier ends with a dedicated Review unit, linked Grammar in Context guides, and printable A4 study sheets.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.step} className="space-y-3">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0f6b64]">
                <Icon className="h-4 w-4" />
                <span>{item.step}</span>
              </div>
              <h3 className="font-serif text-2xl font-medium text-[#111c1b]">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#475654]">
                {item.desc.replaceAll("`", "")}
              </p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
