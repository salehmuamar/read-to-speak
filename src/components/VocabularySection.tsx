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
            className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-amber-300"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-stone-400">
                      {number}
                    </span>
                    <h4 className="text-base font-bold text-stone-900" dir="ltr">
                      {item.word}
                    </h4>
                  </div>
                  <span className="mt-1 inline-block rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                    {item.partOfSpeech}
                  </span>
                </div>
                <span
                  className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800"
                  dir="rtl"
                >
                  {item.arabicHint}
                </span>
              </div>

              <div className="mt-3 space-y-2 text-xs" dir="ltr">
                <div>
                  <span className="font-semibold text-stone-500">
                    {t.meaningLabel}:{" "}
                  </span>
                  <span className="text-stone-800">{item.meaning}</span>
                </div>
                <div>
                  <span className="font-semibold text-stone-500">
                    {t.exampleLabel}:{" "}
                  </span>
                  <span className="italic text-stone-700">
                    &ldquo;{item.example}&rdquo;
                  </span>
                </div>
              </div>
            </div>

            {/* 4 Browser TTS Pronunciation Buttons matching Read to Speak */}
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-stone-100 pt-3 print:hidden">
              <button
                type="button"
                onClick={() => speakText(item.word, 0.95)}
                className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-stone-800"
              >
                <Volume2 className="h-3 w-3" />
                <span>Word</span>
              </button>
              <button
                type="button"
                onClick={() => speakText(fullRead, 0.95)}
                className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
              >
                <Volume2 className="h-3 w-3" />
                <span>{t.allAudio}</span>
              </button>
              <button
                type="button"
                onClick={() => speakText(item.meaning, 0.95)}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100"
              >
                <Volume2 className="h-3 w-3" />
                <span>{t.meaningLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => speakText(item.example, 0.95)}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100"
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
