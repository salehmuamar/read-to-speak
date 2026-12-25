"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Headphones,
  MessageSquare,
  Play,
  Repeat,
  Sparkles,
  Target,
} from "lucide-react";
import { CEFR_LEVELS } from "@/data/curriculum/levels";
import type { CefrLevel, UnitData } from "@/types/curriculum";
import { useLocale } from "./LocaleProvider";

interface HomeClientProps {
  units: UnitData[];
}

const BOOK_PALETTES: Record<
  CefrLevel,
  { core: string; cont: string; accent: string; badge: string }
> = {
  A2: {
    core: "from-[#2d7871] to-[#1e544f]",
    cont: "from-[#3b8a82] to-[#235f59]",
    accent: "text-[#cbe7e3]",
    badge: "bg-[#eaf4f2] text-[#0f6b64] ring-[#bedcd7]",
  },
  B1: {
    core: "from-[#0f6b64] to-[#0a4a45]",
    cont: "from-[#1d7a72] to-[#0f5852]",
    accent: "text-[#cce9e4]",
    badge: "bg-[#eaf4f2] text-[#0f6b64] ring-[#bedcd7]",
  },
  "B1+": {
    core: "from-[#0d5e58] to-[#093e3a]",
    cont: "from-[#186e67] to-[#0c4a46]",
    accent: "text-[#c3e3de]",
    badge: "bg-[#e7f1f0] text-[#0c5c56] ring-[#b8d4d0]",
  },
  B2: {
    core: "from-[#114e4a] to-[#0c312f]",
    cont: "from-[#1b5e59] to-[#0f3c3a]",
    accent: "text-[#bddbd7]",
    badge: "bg-[#e6efee] text-[#0b4b47] ring-[#b5ceca]",
  },
  "B2+": {
    core: "from-[#173d3b] to-[#102827]",
    cont: "from-[#1f4d4a] to-[#122e2c]",
    accent: "text-[#b6d3cf]",
    badge: "bg-[#e8eeed] text-[#153937] ring-[#bdc9c7]",
  },
  C1: {
    core: "from-[#111c1b] to-[#0a1211]",
    cont: "from-[#1d2d2b] to-[#101a19]",
    accent: "text-[#b8d4d0]",
    badge: "bg-[#eaeceb] text-[#111c1b] ring-[#c4cbc9]",
  },
};

export function HomeClient({ units }: HomeClientProps) {
  const { locale, t } = useLocale();
  const [selectedLevel, setSelectedLevel] = useState<CefrLevel>("B1");

  const activeLevelInfo =
    CEFR_LEVELS.find((l) => l.id === selectedLevel) ?? CEFR_LEVELS[1];
  const palette = BOOK_PALETTES[selectedLevel];
  const levelUnits = units.filter((u) => u.level === selectedLevel);
  const customUnits = units.filter((u) => u.isCustom);

  const regularUnits = levelUnits.filter((u) => u.track !== "review");
  const reviewUnits = levelUnits.filter((u) => u.track === "review");

  return (
    <div className="space-y-16">
      {/* Two-Column Editorial Hero */}
      <section className="grid items-center gap-8 rounded-[2rem] border border-[#e2e7e5] bg-white p-6 sm:p-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#eaf4f2] px-3.5 py-1.5 text-xs font-semibold text-[#0f6b64] ring-1 ring-[#bedcd7]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{t.heroEyebrow}</span>
          </div>

          <p
            dir="rtl"
            className="rounded-2xl border border-[#bedcd7] bg-[#f3f8f7] px-4 py-3 text-sm font-semibold leading-relaxed text-[#111c1b]"
          >
            {locale === "ar"
              ? "للطلاب والمهنيين العرب الذين يفهمون الإنجليزية ويصعب عليهم التحدّث: حوّل قراءتك واستماعك إلى كلام واثق خلال 45 دقيقة يومياً."
              : "For Arabic-speaking learners who understand English but hesitate to speak: turn reading & listening into confident speech in 45 min/day."}
          </p>

          <h1 className="font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-[#111c1b] sm:text-5xl lg:text-6xl">
            {t.heroTitle}{" "}
            <span className="italic text-[#0f6b64]">{t.heroAccent}</span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#475654]">
            {t.heroSubtitle}
          </p>

          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/learn/B1/b1-unit-01"
              className="inline-flex items-center gap-2 rounded-full bg-[#0f6b64] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0b534d]"
            >
              <span>
                {locale === "ar" ? "جرّب درساً كاملاً مجاناً (B1)" : "Try Free Sample Lesson (B1)"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/method"
              className="inline-flex items-center gap-2 rounded-full border border-[#e2e7e5] bg-white px-5 py-3 text-sm font-semibold text-[#111c1b] transition hover:border-[#0f6b64] hover:text-[#0f6b64]"
            >
              <Compass className="h-4 w-4 text-[#0f6b64]" />
              <span>{t.ctaMethod}</span>
            </Link>
            <Link
              href="/placement-test"
              className="inline-flex items-center gap-2 rounded-full bg-[#eaf4f2] px-5 py-3 text-sm font-semibold text-[#0f6b64] ring-1 ring-[#bedcd7] transition hover:bg-[#d8eeeb]"
            >
              <Target className="h-4 w-4" />
              <span>{t.ctaPlacement}</span>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 border-t border-[#e2e7e5] pt-5 text-xs">
            <div>
              <div className="font-serif text-2xl font-bold text-[#111c1b]">
                A2→C1
              </div>
              <div className="text-[#687774]">
                {locale === "ar" ? "6 مستويات كاملة" : "6 CEFR levels"}
              </div>
            </div>
            <div>
              <div className="font-serif text-2xl font-bold text-[#111c1b]">
                {units.length}
              </div>
              <div className="text-[#687774]">
                {locale === "ar" ? "وحدة ومراجعة" : "Units & Reviews"}
              </div>
            </div>
            <div>
              <div className="font-serif text-2xl font-bold text-[#0f6b64]">
                100%
              </div>
              <div className="text-[#687774]">
                {locale === "ar" ? "مفتوح ومجاني" : "Open & Unlocked"}
              </div>
            </div>
          </div>
        </div>

        {/* Live Editorial Preview Card */}
        <div
          className="relative rounded-3xl border border-[#e2e7e5] bg-[#f3f6f5] p-5 sm:p-6"
          dir="ltr"
        >
          <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#687774]">
            <span className="inline-flex items-center gap-1.5 text-[#0f6b64]">
              <Headphones className="h-3.5 w-3.5" />
              <span>B1 Core · Unit 01</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[#475654] ring-1 ring-[#e2e7e5]">
              <Clock className="h-3 w-3" />
              01:02
            </span>
          </div>

          <h2 className="mt-3 font-serif text-2xl font-semibold text-[#111c1b]">
            The tree that bends
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-[#475654]">
            &ldquo;People who <strong className="text-[#111c1b]">recover</strong>{" "}
            well from <strong className="text-[#111c1b]">setbacks</strong> are
            not people who never feel pain. They{" "}
            <strong className="text-[#111c1b]">gradually</strong> find their way
            back.&rdquo;
          </p>

          <div className="mt-4 flex items-center gap-3 rounded-xl bg-white p-2.5 ring-1 ring-[#e2e7e5]">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#111c1b] text-white">
              <Play className="h-3.5 w-3.5 fill-current" />
            </span>
            <div className="flex-1">
              <div className="h-1.5 overflow-hidden rounded-full bg-stone-200">
                <div className="h-full w-3/5 rounded-full bg-[#0f6b64]" />
              </div>
              <div className="mt-1 flex justify-between text-[10px] font-semibold text-[#687774]">
                <span>Speed 1x · Repeat 3x</span>
                <span>Shadow Mode</span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-[#e2e7e5] bg-white p-3.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#475654]">
              <span>Word Tracking Grid</span>
              <span className="text-emerald-700">Aim for 5 uses</span>
            </div>
            <div className="mt-2.5 space-y-2 text-xs">
              {[
                { word: "recover", pos: "verb", uses: 5 },
                { word: "setbacks", pos: "noun (pl.)", uses: 3 },
                { word: "gradually", pos: "adverb", uses: 2 },
              ].map((row) => (
                <div
                  key={row.word}
                  className="flex items-center justify-between rounded-lg bg-[#f7f9f8] px-2.5 py-1.5"
                >
                  <div>
                    <span className="font-bold text-[#111c1b]">{row.word}</span>
                    <span className="ml-1.5 text-[10px] text-[#84928f]">
                      {row.pos}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span
                        key={n}
                        className={`flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold ${
                          row.uses >= n
                            ? "bg-emerald-600 text-white"
                            : "bg-stone-200 text-[#84928f]"
                        }`}
                      >
                        {row.uses >= n ? <Check className="h-2.5 w-2.5" /> : ""}
                      </span>
                    ))}
                    {row.uses === 5 && (
                      <CheckCircle2 className="ml-1 h-3.5 w-3.5 text-emerald-600" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Link
            href="/learn/B1/b1-unit-01"
            className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0f6b64] py-2.5 text-xs font-bold text-white transition hover:bg-[#0b534d]"
          >
            <span>Open Interactive Unit</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 6 CEFR Levels Selector + Book Covers Showcase */}
      <section id="levels" className="space-y-6 scroll-mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-3xl font-semibold tracking-tight text-[#111c1b]">
              {t.sectionLevelsTitle}
            </h2>
            <p className="mt-1 text-sm text-[#475654]">
              {t.sectionLevelsSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#e2e7e5] bg-white p-1.5 shadow-xs">
            {CEFR_LEVELS.map((level) => {
              const active = level.id === selectedLevel;
              return (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => setSelectedLevel(level.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    active
                      ? `${level.colorClass} text-white shadow-sm`
                      : "text-[#475654] hover:bg-[#f3f6f5] hover:text-[#111c1b]"
                  }`}
                >
                  {level.id}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-[2rem] border border-[#e2e7e5] bg-white p-6 shadow-sm sm:p-8">
          {/* Book Covers Row ("Two books, one path forward.") */}
          <div className="grid items-center gap-6 border-b border-[#edf0ef] pb-7 lg:grid-cols-[1fr_auto]">
            <div>
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 ${palette.badge}`}
              >
                {locale === "ar"
                  ? "كتابان · مسار واحد متدرّج"
                  : "Two books, one path forward"}
              </span>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-[#111c1b] sm:text-3xl">
                {locale === "ar"
                  ? activeLevelInfo.arabicName
                  : activeLevelInfo.name}
              </h3>
              <p className="mt-1.5 max-w-xl text-sm text-[#475654]">
                {locale === "ar"
                  ? activeLevelInfo.arabicSubtitle
                  : activeLevelInfo.subtitle}
              </p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-[#475654]">
                <span className="rounded-lg bg-[#f3f6f5] px-3 py-1.5">
                  {activeLevelInfo.totalUnits} {t.unitsLabel}
                </span>
                <span className="rounded-lg bg-[#f3f6f5] px-3 py-1.5">
                  {activeLevelInfo.wordsPerUnit} {t.wordsPerUnitLabel}
                </span>
                <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-emerald-800">
                  {levelUnits.length}{" "}
                  {locale === "ar" ? "وحدات جاهزة للتدريب" : "ready to study now"}
                </span>
              </div>
            </div>

            {/* Stylized Hardcover Book Covers */}
            <div className="flex items-end gap-3" dir="ltr">
              {[
                { label: activeLevelInfo.books[0], part: "PART 1", grad: palette.core },
                { label: activeLevelInfo.books[1], part: "PART 2", grad: palette.cont },
              ].map((book) => (
                <div
                  key={book.part}
                  className={`relative flex h-40 w-28 flex-col justify-between overflow-hidden rounded-r-xl rounded-l-sm bg-gradient-to-br p-3 text-white shadow-lg ring-1 ring-black/10 ${book.grad}`}
                >
                  <div className="absolute inset-y-0 left-0 w-1.5 bg-white/15" />
                  <div className={`text-[9px] font-bold tracking-widest ${palette.accent}`}>
                    {book.part}
                  </div>
                  <div>
                    <div className="font-serif text-lg font-bold italic leading-none">
                      {activeLevelInfo.id}
                    </div>
                    <div className="mt-1 text-[9px] leading-tight text-white/80">
                      Read to Speak
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Regular Units */}
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {regularUnits.map((unit) => (
              <Link
                key={unit.id}
                href={`/learn/${encodeURIComponent(unit.level)}/${encodeURIComponent(unit.id)}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#e2e7e5] bg-[#fbfbf9]/60 p-5 transition hover:-translate-y-0.5 hover:border-[#0f6b64] hover:bg-white hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="inline-flex items-center gap-1.5 text-[#0f6b64]">
                      <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#111c1b] text-[11px] text-[#cce9e4]">
                        {unit.label}
                      </span>
                      <span>{unit.topic}</span>
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] text-[#687774] ring-1 ring-[#e2e7e5]">
                      {unit.vocabulary.length} words
                    </span>
                  </div>
                  <h4 className="mt-3 font-serif text-lg font-semibold text-[#111c1b] group-hover:text-[#0f6b64]">
                    {unit.title}
                  </h4>
                  <p
                    className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#475654]"
                    dir="ltr"
                  >
                    {unit.passage[0]}
                  </p>
                  <div className="mt-3 rounded-lg bg-white/90 px-2.5 py-1.5 text-[11px] font-medium text-[#475654] ring-1 ring-[#e2e7e5]/70">
                    {locale === "ar"
                      ? unit.grammarFocus.arabicTitle
                      : unit.grammarFocus.title}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#e2e7e5]/70 pt-3 text-xs font-semibold text-[#1f2d2b]">
                  <span>{t.openUnit}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>

          {/* Review Unit Banner */}
          {reviewUnits.map((unit) => (
            <Link
              key={unit.id}
              href={`/learn/${encodeURIComponent(unit.level)}/${encodeURIComponent(unit.id)}`}
              className="group mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#9ec8c1] bg-gradient-to-r from-amber-50 to-orange-50/60 p-5 transition hover:border-amber-500 hover:shadow-md"
            >
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0f6b64] text-xs font-bold text-white">
                  {unit.label}
                </span>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wide text-[#0f6b64]">
                    {unit.topic} · {unit.vocabulary.length} recycled words
                  </div>
                  <h4 className="font-serif text-lg font-semibold text-[#111c1b]">
                    {unit.title}
                  </h4>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111c1b] px-4 py-2 text-xs font-semibold text-white transition group-hover:bg-[#0f6b64]">
                <span>{t.openUnit}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Custom Generated Units */}
      {customUnits.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-[#111c1b]">
              Your Custom AI Units
            </h2>
            <Link
              href="/generator"
              className="text-xs font-semibold text-[#0f6b64] hover:underline"
            >
              + Generate Another Unit
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {customUnits.map((unit) => (
              <Link
                key={unit.id}
                href={`/learn/${encodeURIComponent(unit.level)}/${encodeURIComponent(unit.id)}`}
                className="rounded-2xl border border-indigo-200 bg-[#f3f8f7]/40 p-4 transition hover:bg-[#f3f8f7]"
              >
                <div className="text-xs font-bold text-indigo-700">
                  {unit.level} · {unit.topic}
                </div>
                <div className="mt-1 font-serif text-base font-semibold text-[#111c1b]">
                  {unit.title}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 6-Step Read to Speak Method Overview + Formula Strip */}
      <section className="overflow-hidden rounded-[2rem] border border-[#e2e7e5] bg-white shadow-sm">
        <div className="p-6 sm:p-8">
          <div className="text-center">
            <h2 className="font-serif text-3xl font-semibold text-[#111c1b]">
              {t.methodHeading}
            </h2>
            <p className="mt-1.5 text-sm text-[#475654]">
              {t.methodSubheading}
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#bedcd7] bg-[#f3f8f7] p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0f6b64]">
                <Headphones className="h-4 w-4" />
                <span>{t.inputLabel}</span>
              </div>
              <ul className="mt-3 space-y-3 text-xs leading-relaxed text-[#475654]">
                <li>
                  <strong className="text-[#111c1b]">{t.listenTitle}:</strong>{" "}
                  {t.listenDesc}
                </li>
                <li>
                  <strong className="text-[#111c1b]">{t.shadowTitle}:</strong>{" "}
                  {t.shadowDesc}
                </li>
                <li>
                  <strong className="text-[#111c1b]">{t.readTitle}:</strong>{" "}
                  {t.readDesc}
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                <MessageSquare className="h-4 w-4" />
                <span>{t.outputLabel}</span>
              </div>
              <ul className="mt-3 space-y-3 text-xs leading-relaxed text-[#475654]">
                <li>
                  <strong className="text-[#111c1b]">{t.vocabTitle}:</strong>{" "}
                  {t.vocabDesc}
                </li>
                <li>
                  <strong className="text-[#111c1b]">{t.speakTitle}:</strong>{" "}
                  {t.speakDesc}
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#bedcd7] bg-[#f3f8f7] p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0f6b64]">
                <Repeat className="h-4 w-4" />
                <span>{t.reviewLabel}</span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#475654]">
                <strong className="text-[#111c1b]">{t.reviewTitle}:</strong>{" "}
                {t.reviewDesc}
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#0f6b64]">
                <BookOpen className="h-4 w-4" />
                <span>{t.formulaReview}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Formula Bar echoing the original platform */}
        <div className="grid divide-y divide-[#233230] bg-[#111c1b] text-center text-xs font-semibold text-stone-200 md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="px-4 py-3.5 text-[#cce9e4]">{t.formulaInput}</div>
          <div className="px-4 py-3.5 text-emerald-300">{t.formulaOutput}</div>
          <div className="px-4 py-3.5 text-[#cce9e4]">{t.formulaReview}</div>
        </div>
      </section>

      {/* Clear A2 -> C1 Progression Comparison */}
      <section className="rounded-[2rem] border border-[#e2e7e5] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#111c1b] sm:text-3xl">
              {locale === "ar"
                ? "كيف تختلف التجربة من مستوى لآخر (A2 → C1)؟"
                : "How Does the Experience Change from A2 to C1?"}
            </h2>
            <p className="mt-1 text-sm text-[#475654]">
              {locale === "ar"
                ? "مقارنة سريعة تساعدك تعرف نقطة البداية الأنسب لك ونتيجة كل مرحلة."
                : "A quick roadmap showing text difficulty, vocabulary load, and speaking outcome per tier."}
            </p>
          </div>
          <Link
            href="/placement-test"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf4f2] px-4 py-2 text-xs font-semibold text-[#0f6b64] ring-1 ring-[#bedcd7] hover:bg-[#e3f1ef]"
          >
            <Target className="h-3.5 w-3.5" />
            <span>
              {locale === "ar" ? "مش متأكد من مستواك؟ اختبره مجاناً" : "Unsure? Take Free Placement Test"}
            </span>
          </Link>
        </div>

        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              lvl: "A2" as CefrLevel,
              badge: "bg-emerald-50 text-emerald-900 ring-emerald-200",
              arTitle: "الأساسيات اليومية",
              enTitle: "Daily Foundations",
              arLoad: "20 كلمة/وحدة · قصص قصيرة ومباشرة",
              enLoad: "20 words/unit · short everyday stories",
              arOut: "تقديم نفسك، روتينك، مواقف السفر والتسوّق بثقة.",
              enOut: "Handle introductions, routines, travel & shopping smoothly.",
            },
            {
              lvl: "B1" as CefrLevel,
              badge: "bg-[#eaf4f2] text-[#0f6b64] ring-[#bedcd7]",
              arTitle: "النواة العملية (نقطة البدء الأشهر)",
              enTitle: "Core Fluency (Popular Start)",
              arLoad: "15 كلمة/وحدة · مواقف حياة وعمل",
              enLoad: "15 words/unit · real-life & work contexts",
              arOut: "سرد التجارب وإبداء الرأي وربط الأفكار بجمل طبيعية.",
              enOut: "Share stories, explain opinions & connect ideas naturally.",
            },
            {
              lvl: "B1+" as CefrLevel,
              badge: "bg-[#f3f8f7] text-[#0f6b64] ring-[#bedcd7]",
              arTitle: "جسر الطلاقة",
              enTitle: "Fluency Bridge",
              arLoad: "15 كلمة/وحدة · نصوص أطول وسرعة أعلى",
              enLoad: "15 words/unit · longer passages & faster flow",
              arOut: "الانتقال من جمل بسيطة إلى حوارات متماسكة ومقنعة.",
              enOut: "Move from simple sentences to cohesive discussions.",
            },
            {
              lvl: "B2" as CefrLevel,
              badge: "bg-[#eaf4f2] text-[#0f6b64] ring-[#bedcd7]",
              arTitle: "الإتقان المهني",
              enTitle: "Professional Communication",
              arLoad: "15 كلمة/وحدة · مقالات عمل ومناقشات",
              enLoad: "15 words/unit · workplace & opinion articles",
              arOut: "إدارة الاجتماعات والمقابلات وتقديم الحجج بوضوح.",
              enOut: "Lead meetings, interviews & structured arguments clearly.",
            },
            {
              lvl: "B2+" as CefrLevel,
              badge: "bg-[#f3f8f7] text-[#0f6b64] ring-[#bedcd7]",
              arTitle: "ما قبل المتقدّم",
              enTitle: "Upper-Advanced Bridge",
              arLoad: "15 كلمة/وحدة · تعابير دقيقة ونبرات أسلوبية",
              enLoad: "15 words/unit · nuanced idioms & tone control",
              arOut: "التعبير بدقة عالية في المواقف الحساسة والتفاوض.",
              enOut: "Express subtle tone, negotiation & complex reasoning.",
            },
            {
              lvl: "C1" as CefrLevel,
              badge: "bg-rose-50 text-rose-900 ring-rose-200",
              arTitle: "الطلاقة الكاملة",
              enTitle: "Executive Mastery",
              arLoad: "15 كلمة/وحدة · نصوص فكرية وبلاغية متقدمة",
              enLoad: "15 words/unit · analytical & rhetorical texts",
              arOut: "تحدّث عفوي ومؤثّر بأسلوب يقارب الناطقين الأصليين.",
              enOut: "Speak spontaneously with precision and near-native flow.",
            },
          ].map((row) => (
            <button
              key={row.lvl}
              type="button"
              onClick={() => {
                setSelectedLevel(row.lvl);
                window.scrollTo({ top: 520, behavior: "smooth" });
              }}
              className="flex flex-col items-start gap-2 rounded-2xl border border-[#e2e7e5] bg-[#f3f6f5] p-4 text-start transition hover:border-[#0f6b64] hover:bg-white hover:shadow-xs"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${row.badge}`}>
                  {row.lvl}
                </span>
                <span className="text-[11px] font-medium text-[#687774]">
                  {locale === "ar" ? row.arLoad : row.enLoad}
                </span>
              </div>
              <div className="text-sm font-bold text-[#111c1b]">
                {locale === "ar" ? row.arTitle : row.enTitle}
              </div>
              <p className="text-xs leading-relaxed text-[#475654]">
                {locale === "ar" ? row.arOut : row.enOut}
              </p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
