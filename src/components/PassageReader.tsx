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
    <section className="rounded-2xl border border-[#e2e7e5] bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#111c1b]">
            Reading Passage · Step 3
          </h3>
          <p className="text-xs text-[#687774]">
            Click any word to jump audio directly to it. Highlighted words show definitions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setHidden((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#d3dcd9] bg-[#f7f9f8] px-3.5 py-2 text-xs font-semibold text-[#1f2d2b] transition hover:border-amber-500 hover:bg-[#eaf4f2] print:hidden"
        >
          {hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          <span>{hidden ? t.showPassage : t.hidePassage}</span>
        </button>
      </div>

      {hidden ? (
        <div className="mt-4 rounded-xl border border-dashed border-[#9ec8c1] bg-[#f3f8f7] p-6 text-center print:hidden">
          <p className="text-sm font-semibold text-[#111c1b]">
            {t.passageHiddenTitle}
          </p>
          <p className="mx-auto mt-1 max-w-xl text-xs text-[#0f6b64]">
            {t.passageHiddenHint}
          </p>
          <button
            type="button"
            onClick={() => setHidden(false)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0f6b64] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0b534d]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t.showPassage}</span>
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4 leading-8 text-[#1f2d2b]" dir="ltr">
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
                          ? "border-b-2 border-[#0f6b64]/80 font-medium text-[#111c1b] hover:bg-[#e3f1ef]"
                          : "hover:bg-[#f3f6f5]"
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
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#bedcd7] bg-[#eaf4f2] p-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#111c1b]" dir="ltr">
                {selectedVocab.word}
              </span>
              <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-[#475654]">
                {selectedVocab.partOfSpeech}
              </span>
              <span className="text-xs font-semibold text-[#0f6b64]" dir="rtl">
                {selectedVocab.arabicHint}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#475654]" dir="ltr">
              {selectedVocab.meaning} — <em>&ldquo;{selectedVocab.example}&rdquo;</em>
            </p>
          </div>
          <button
            type="button"
            onClick={() => speakText(selectedVocab.word, 0.95)}
            className="inline-flex items-center gap-1 rounded-lg bg-[#111c1b] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0f6b64]"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Pronounce</span>
          </button>
        </div>
      )}

      <div className="mt-5 rounded-xl border border-[#e2e7e5] bg-[#f7f9f8] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#475654]">
            <GraduationCap className="h-4 w-4 text-[#0f6b64]" />
            <span>{t.grammarFocus}</span>
          </div>
          <Link
            href={
              grammarFocus.grammarLessonId
                ? `/grammar#${grammarFocus.grammarLessonId}`
                : "/grammar"
            }
            className="text-xs font-semibold text-[#0f6b64] underline-offset-4 hover:underline print:hidden"
          >
            {t.viewGrammarGuide} →
          </Link>
        </div>
        <h4 className="mt-1.5 text-sm font-bold text-[#111c1b]">
          {locale === "ar" ? grammarFocus.arabicTitle : grammarFocus.title}
        </h4>
        <p className="mt-1 text-xs leading-relaxed text-[#475654]">
          {locale === "ar"
            ? grammarFocus.arabicExplanation
            : grammarFocus.explanation}
        </p>
        <ul className="mt-2 space-y-1 text-xs text-[#1f2d2b]" dir="ltr">
          {grammarFocus.examples.map((ex, idx) => (
            <li key={idx} className="rounded bg-white px-2.5 py-1.5 ring-1 ring-[#e2e7e5]/80">
              {ex}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
