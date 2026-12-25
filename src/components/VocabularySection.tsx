"use client";

import { useState } from "react";
import { ChevronDown, Volume2 } from "lucide-react";
import type { VocabItem } from "@/types/curriculum";
import { speakText } from "@/lib/speech";
import { useLocale } from "./LocaleProvider";

interface VocabularySectionProps {
  vocabulary: VocabItem[];
}

/**
 * Typographic Vocabulary Ledger:
 * Replaces the noisy 15-card / 60-button grid with calm scannable rows.
 * One primary Play button per row; expand any row for example + secondary audio.
 */
export function VocabularySection({ vocabulary }: VocabularySectionProps) {
  const { t } = useLocale();
  const [openId, setOpenId] = useState<string | null>(vocabulary[0]?.id ?? null);

  return (
    <div className="divide-y divide-[#e2e7e5] border-y border-[#e2e7e5]">
      {vocabulary.map((item, idx) => {
        const number = String(idx + 1).padStart(2, "0");
        const isOpen = openId === item.id;
        const fullRead = `${item.word}. Meaning: ${item.meaning}. Example: ${item.example}`;

        return (
          <div key={item.id} className={isOpen ? "bg-[#f3f8f7]/60" : "bg-transparent"}>
            <div className="flex items-center justify-between gap-3 px-2 py-3.5 sm:px-3">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex min-w-0 flex-1 items-center gap-3 text-start"
              >
                <span className="w-6 shrink-0 font-mono text-[11px] tabular-nums text-[#84928f]">
                  {number}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-2" dir="ltr">
                    <span className="font-serif text-lg font-medium text-[#111c1b]">
                      {item.word}
                    </span>
                    <span className="text-[11px] text-[#687774]">
                      {item.partOfSpeech}
                    </span>
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#475654]">
                    <span className="font-medium text-[#0f6b64]" dir="rtl">
                      {item.arabicHint}
                    </span>
                    <span className="truncate text-[#687774]" dir="ltr">
                      — {item.meaning}
                    </span>
                  </div>
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#84928f] transition ${
                    isOpen ? "rotate-180 text-[#0f6b64]" : ""
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => speakText(item.word, 0.95)}
                aria-label={`Play ${item.word}`}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#e2e7e5] bg-white text-[#0f6b64] transition hover:border-[#0f6b64] hover:bg-[#0f6b64] hover:text-white print:hidden"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {isOpen && (
              <div className="space-y-2.5 border-t border-[#e2e7e5]/70 px-11 pb-4 pt-3 text-xs">
                <p className="font-serif text-[15px] italic text-[#111c1b]" dir="ltr">
                  &ldquo;{item.example}&rdquo;
                </p>
                <div className="flex flex-wrap items-center gap-3 print:hidden">
                  <button
                    type="button"
                    onClick={() => speakText(fullRead, 0.95)}
                    className="inline-flex items-center gap-1 font-semibold text-[#0f6b64] hover:underline"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{t.allAudio}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakText(item.meaning, 0.95)}
                    className="inline-flex items-center gap-1 font-medium text-[#475654] hover:text-[#111c1b]"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{t.meaningLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => speakText(item.example, 0.95)}
                    className="inline-flex items-center gap-1 font-medium text-[#475654] hover:text-[#111c1b]"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>{t.exampleLabel}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
