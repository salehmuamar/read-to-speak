"use client";

import { Volume2 } from "lucide-react";
import type { VocabItem } from "@/types/curriculum";
import { speakText } from "@/lib/speech";
import { useLocale } from "./LocaleProvider";

interface VocabularySectionProps {
  vocabulary: VocabItem[];
}

export function VocabularySection({ vocabulary }: VocabularySectionProps) {
  const { t } = useLocale();

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {vocabulary.map((item, idx) => {
        const number = String(idx + 1).padStart(2, "0");
        const fullRead = `${item.word}. Meaning: ${item.meaning}. Example: ${item.example}`;

        return (
          <article
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-[#e2e7e5] bg-white p-4 shadow-sm transition hover:border-[#9ec8c1]"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#84928f]">
                      {number}
                    </span>
                    <h4 className="text-base font-bold text-[#111c1b]" dir="ltr">
                      {item.word}
                    </h4>
                  </div>
                  <span className="mt-1 inline-block rounded-md bg-[#f3f6f5] px-2 py-0.5 text-[11px] font-medium text-[#475654]">
                    {item.partOfSpeech}
                  </span>
                </div>
                <span
                  className="rounded-md bg-[#eaf4f2] px-2 py-0.5 text-xs font-semibold text-[#0f6b64]"
                  dir="rtl"
                >
                  {item.arabicHint}
                </span>
              </div>

              <div className="mt-3 space-y-2 text-xs" dir="ltr">
                <div>
                  <span className="font-semibold text-[#687774]">
                    {t.meaningLabel}:{" "}
                  </span>
                  <span className="text-[#1f2d2b]">{item.meaning}</span>
                </div>
                <div>
                  <span className="font-semibold text-[#687774]">
                    {t.exampleLabel}:{" "}
                  </span>
                  <span className="italic text-[#475654]">
                    &ldquo;{item.example}&rdquo;
                  </span>
                </div>
              </div>
            </div>

            {/* 4 Browser TTS Pronunciation Buttons matching Read to Speak */}
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#edf0ef] pt-3 print:hidden">
              <button
                type="button"
                onClick={() => speakText(item.word, 0.95)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#111c1b] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0f6b64]"
              >
                <Volume2 className="h-3 w-3" />
                <span>Word</span>
              </button>
              <button
                type="button"
                onClick={() => speakText(fullRead, 0.95)}
                className="inline-flex items-center gap-1 rounded-lg bg-[#0f6b64] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#0b534d]"
              >
                <Volume2 className="h-3 w-3" />
                <span>{t.allAudio}</span>
              </button>
              <button
                type="button"
                onClick={() => speakText(item.meaning, 0.95)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e2e7e5] bg-[#f7f9f8] px-2.5 py-1 text-[11px] font-medium text-[#475654] hover:bg-[#f3f6f5]"
              >
                <Volume2 className="h-3 w-3" />
                <span>{t.meaningLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => speakText(item.example, 0.95)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#e2e7e5] bg-[#f7f9f8] px-2.5 py-1 text-[11px] font-medium text-[#475654] hover:bg-[#f3f6f5]"
              >
                <Volume2 className="h-3 w-3" />
                <span>{t.exampleLabel}</span>
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
