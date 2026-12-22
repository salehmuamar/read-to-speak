"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, GraduationCap, Volume2 } from "lucide-react";
import type { GrammarFocus, VocabItem } from "@/types/curriculum";
import { tokenizeParagraph } from "@/lib/learning-logic";
import { speakText } from "@/lib/speech";
import { useLocale } from "./LocaleProvider";

interface PassageReaderProps {
  passage: string[];
  vocabulary: VocabItem[];
  grammarFocus: GrammarFocus;
  activeCharOffset: number;
  onJumpToOffset: (remainingText: string, charOffset: number) => void;
}

export function PassageReader({
  passage,
  vocabulary,
  grammarFocus,
  activeCharOffset,
  onJumpToOffset,
}: PassageReaderProps) {
  const { locale, t } = useLocale();
  // Default hidden to reinforce Read to Speak's "Listen FIRST, don't start by reading!" rule
  const [hidden, setHidden] = useState<boolean>(true);
  const [selectedVocab, setSelectedVocab] = useState<VocabItem | null>(null);

  const fullText = useMemo(() => passage.join(" "), [passage]);

  const tokenizedParagraphs = useMemo(() => {
    let tokenIndex = 0;
    let charOffset = 0;
    return passage.map((paragraph) => {
      const tokens = tokenizeParagraph(paragraph, vocabulary, tokenIndex, charOffset);
      tokenIndex += tokens.length;
      charOffset += paragraph.length + 1;
      return tokens;
    });
  }, [passage, vocabulary]);

  const vocabById = useMemo(() => {
    const map = new Map<string, VocabItem>();
    for (const item of vocabulary) {
      map.set(item.id, item);
    }
    return map;
  }, [vocabulary]);

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-stone-900">
            Reading Passage · Step 3
          </h3>
          <p className="text-xs text-stone-500">
            Click any word to jump audio directly to it. Highlighted words show definitions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setHidden((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2 text-xs font-semibold text-stone-800 transition hover:border-amber-500 hover:bg-amber-50 print:hidden"
        >
          {hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          <span>{hidden ? t.showPassage : t.hidePassage}</span>
        </button>
      </div>

      {hidden ? (
        <div className="mt-4 rounded-xl border border-dashed border-amber-300 bg-amber-50/50 p-6 text-center print:hidden">
          <p className="text-sm font-semibold text-amber-950">
            {t.passageHiddenTitle}
          </p>
          <p className="mx-auto mt-1 max-w-xl text-xs text-amber-800">
            {t.passageHiddenHint}
          </p>
          <button
            type="button"
            onClick={() => setHidden(false)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-amber-700"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t.showPassage}</span>
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4 leading-8 text-stone-800" dir="ltr">
          {tokenizedParagraphs.map((tokens, pIdx) => (
            <p key={pIdx} className="text-[16px] sm:text-[17px]">
              {tokens.map((token) => {
                const isTarget = Boolean(token.matchedVocabId);
                const isActive =
                  activeCharOffset >= token.charOffset &&
                  activeCharOffset < token.charOffset + token.text.length + 1;

                return (
                  <button
                    key={token.index}
                    type="button"
                    onClick={() => {
                      const remaining = fullText.slice(token.charOffset);
                      onJumpToOffset(remaining, token.charOffset);
                      if (token.matchedVocabId) {
                        setSelectedVocab(vocabById.get(token.matchedVocabId) ?? null);
                      }
                    }}
                    title={`Jump to "${token.cleanWord}"`}
                    className={`mr-1 inline rounded px-0.5 text-left transition ${
                      isActive
                        ? "bg-amber-300 text-stone-950"
                        : isTarget
                          ? "border-b-2 border-amber-400/80 font-medium text-stone-900 hover:bg-amber-100"
                          : "hover:bg-stone-100"
                    }`}
                  >
                    {token.text}
                  </button>
                );
              })}
            </p>
          ))}
        </div>
      )}

      {selectedVocab && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-stone-900" dir="ltr">
                {selectedVocab.word}
              </span>
              <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-stone-600">
                {selectedVocab.partOfSpeech}
              </span>
              <span className="text-xs font-semibold text-amber-800" dir="rtl">
                {selectedVocab.arabicHint}
              </span>
            </div>
            <p className="mt-1 text-xs text-stone-700" dir="ltr">
              {selectedVocab.meaning} — <em>&ldquo;{selectedVocab.example}&rdquo;</em>
            </p>
          </div>
          <button
            type="button"
            onClick={() => speakText(selectedVocab.word, 0.95)}
            className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Pronounce</span>
          </button>
        </div>
      )}

      <div className="mt-5 rounded-xl border border-stone-200 bg-stone-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-stone-700">
            <GraduationCap className="h-4 w-4 text-amber-700" />
            <span>{t.grammarFocus}</span>
          </div>
          <Link
            href={
              grammarFocus.grammarLessonId
                ? `/grammar#${grammarFocus.grammarLessonId}`
                : "/grammar"
            }
            className="text-xs font-semibold text-amber-800 underline-offset-4 hover:underline print:hidden"
          >
            {t.viewGrammarGuide} →
          </Link>
        </div>
        <h4 className="mt-1.5 text-sm font-bold text-stone-900">
          {locale === "ar" ? grammarFocus.arabicTitle : grammarFocus.title}
        </h4>
        <p className="mt-1 text-xs leading-relaxed text-stone-600">
          {locale === "ar"
            ? grammarFocus.arabicExplanation
            : grammarFocus.explanation}
        </p>
        <ul className="mt-2 space-y-1 text-xs text-stone-800" dir="ltr">
          {grammarFocus.examples.map((ex, idx) => (
            <li key={idx} className="rounded bg-white px-2.5 py-1.5 ring-1 ring-stone-200/80">
              {ex}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
