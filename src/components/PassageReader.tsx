"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Volume2 } from "lucide-react";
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
    for (const item of vocabulary) map.set(item.id, item);
    return map;
  }, [vocabulary]);

  return (
    <section className="space-y-6">
      {/* Header row with ONE single toggle button (no duplication!) */}
      <div className="flex items-center justify-between gap-3 border-b border-[#e2e7e5] pb-3">
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0f6b64]">
            {locale === "ar" ? "نص القراءة · Reading Room" : "Reading Room"}
          </h2>
          <p className="mt-0.5 text-xs text-[#687774]">
            {locale === "ar"
              ? "اضغط على أي كلمة لبدء الصوت منها مباشرة."
              : "Click any word to jump audio directly to it."}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setHidden((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#d3dcd9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111c1b] transition hover:border-[#0f6b64] hover:text-[#0f6b64] print:hidden"
        >
          {hidden ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span>{hidden ? t.showPassage : t.hidePassage}</span>
        </button>
      </div>

      {hidden ? (
        <div className="rounded-2xl bg-[#f3f8f7] px-6 py-10 text-center print:hidden">
          <p className="font-serif text-xl font-medium text-[#111c1b]">
            {t.passageHiddenTitle}
          </p>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#475654]">
            {t.passageHiddenHint}
          </p>
        </div>
      ) : (
        <div className="space-y-5 font-serif text-[19px] leading-[1.9] text-[#111c1b]" dir="ltr">
          {tokenizedParagraphs.map((tokens, pIdx) => (
            <p key={pIdx}>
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
                        ? "bg-amber-200 text-[#111c1b]"
                        : isTarget
                          ? "border-b border-[#0f6b64] font-semibold text-[#0f6b64] hover:bg-[#eaf4f2]"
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

      {/* Inline definition bar when clicking a target word */}
      {selectedVocab && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#bedcd7] bg-[#eaf4f2]/70 px-4 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-serif text-base font-bold text-[#111c1b]" dir="ltr">
                {selectedVocab.word}
              </span>
              <span className="text-xs text-[#687774]">{selectedVocab.partOfSpeech}</span>
              <span className="text-xs font-semibold text-[#0f6b64]" dir="rtl">
                · {selectedVocab.arabicHint}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#475654]" dir="ltr">
              {selectedVocab.meaning} — <em>&ldquo;{selectedVocab.example}&rdquo;</em>
            </p>
          </div>
          <button
            type="button"
            onClick={() => speakText(selectedVocab.word, 0.95)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0f6b64] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0b534d]"
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>Play</span>
          </button>
        </div>
      )}

      {/* Quiet Editorial Grammar Note (no heavy nested boxes) */}
      <div className="border-t border-[#e2e7e5] pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#687774]">
            {t.grammarFocus}
          </span>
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
        <h3 className="mt-1.5 font-serif text-lg font-medium text-[#111c1b]">
          {locale === "ar" ? grammarFocus.arabicTitle : grammarFocus.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#475654]">
          {locale === "ar"
            ? grammarFocus.arabicExplanation
            : grammarFocus.explanation}
        </p>
        <ul className="mt-3 space-y-1.5 border-s-2 border-[#0f6b64]/40 ps-3 text-xs italic text-[#111c1b]" dir="ltr">
          {grammarFocus.examples.map((ex, idx) => (
            <li key={idx}>{ex}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
