"use client";

import { useMemo, useState } from "react";
import { Check, CheckCircle2, Printer } from "lucide-react";
import type { VocabItem, WordTrackingRow } from "@/types/curriculum";
import { computeUnitProgress, MAX_WORD_USES } from "@/lib/learning-logic";
import { useLocale } from "./LocaleProvider";

type FilterMode = "all" | "in_progress" | "activated";

interface WordTrackingGridProps {
  vocabulary: VocabItem[];
  tracking: WordTrackingRow[];
  onSetWordUses: (wordId: string, nextUses: number) => void;
  onSaveExampleUsed: (wordId: string, exampleUsed: string) => void;
  onOpenPrint: () => void;
}

export function WordTrackingGrid({
  vocabulary,
  tracking,
  onSetWordUses,
  onSaveExampleUsed,
  onOpenPrint,
}: WordTrackingGridProps) {
  const { t } = useLocale();
  const [filter, setFilter] = useState<FilterMode>("all");
  const [draftExamples, setDraftExamples] = useState<Record<string, string>>({});

  const trackingMap = useMemo(() => {
    const map = new Map<string, WordTrackingRow>();
    for (const row of tracking) {
      map.set(row.wordId, row);
    }
    return map;
  }, [tracking]);

  const usesByWordId = useMemo(() => {
    const record: Record<string, number> = {};
    for (const item of vocabulary) {
      record[item.id] = trackingMap.get(item.id)?.usesCount ?? 0;
    }
    return record;
  }, [vocabulary, trackingMap]);

  const summary = useMemo(
    () => computeUnitProgress(vocabulary.map((v) => v.id), usesByWordId),
    [vocabulary, usesByWordId],
  );

  const visibleItems = vocabulary.filter((item) => {
    const uses = usesByWordId[item.id] ?? 0;
    if (filter === "activated") return uses >= MAX_WORD_USES;
    if (filter === "in_progress") return uses < MAX_WORD_USES;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#bedcd7] bg-[#f3f8f7] p-4 text-xs text-[#111c1b]">
        <p className="max-w-2xl leading-relaxed">{t.trackingRule}</p>
        <button
          type="button"
          onClick={onOpenPrint}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#1f2d2b] shadow-sm ring-1 ring-[#e2e7e5] transition hover:bg-[#f7f9f8] print:hidden"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>{t.printUnit}</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 rounded-xl bg-[#f3f6f5] p-1 text-xs font-semibold">
          {(
            [
              ["all", `${t.filterAll} (${summary.totalWords})`],
              [
                "in_progress",
                `${t.filterInProgress} (${summary.totalWords - summary.activatedWords})`,
              ],
              ["activated", `${t.filterActivated} (${summary.activatedWords})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-lg px-3 py-1.5 transition ${
                filter === id
                  ? "bg-white text-[#111c1b] shadow-sm"
                  : "text-[#475654] hover:text-[#111c1b]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="text-xs font-semibold text-[#475654]">
          {t.unitProgressLabel}:{" "}
          <span className="text-emerald-700">
            {summary.totalUses} / {summary.targetTotalUses}
          </span>{" "}
          uses · {summary.totalWords} words × 5 ({summary.percent}%)
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#e2e7e5] bg-white shadow-sm">
        <table className="w-full min-w-[680px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-[#e2e7e5] bg-[#f7f9f8] text-left text-xs font-bold uppercase tracking-wider text-[#475654]">
              <th className="px-4 py-3">{t.colWord}</th>
              <th className="px-4 py-3">{t.colPos}</th>
              <th className="px-4 py-3">{t.colUses}</th>
              <th className="px-4 py-3">{t.colProgress}</th>
              <th className="px-4 py-3">{t.colExampleUsed}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#edf0ef]">
            {visibleItems.map((item) => {
              const row = trackingMap.get(item.id);
              const uses = row?.usesCount ?? 0;
              const isActivated = uses >= MAX_WORD_USES;
              const currentExample =
                draftExamples[item.id] !== undefined
                  ? draftExamples[item.id]
                  : (row?.exampleUsed ?? "");

              return (
                <tr
                  key={item.id}
                  className={isActivated ? "bg-emerald-50/40" : "hover:bg-[#f7f9f8]/60"}
                >
                  <td className="px-4 py-3 font-bold text-[#111c1b]" dir="ltr">
                    <div>{item.word}</div>
                    <div className="text-[11px] font-medium text-[#0f6b64]" dir="rtl">
                      {item.arabicHint}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#687774]">
                    {item.partOfSpeech}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5" dir="ltr">
                      {[1, 2, 3, 4, 5].map((boxNum) => {
                        const checked = uses >= boxNum;
                        return (
                          <button
                            key={boxNum}
                            type="button"
                            onClick={() =>
                              onSetWordUses(
                                item.id,
                                checked && uses === boxNum ? boxNum - 1 : boxNum,
                              )
                            }
                            aria-label={`Mark ${item.word} use ${boxNum} of 5`}
                            className={`flex h-7 w-7 items-center justify-center rounded-lg border text-xs font-bold transition ${
                              checked
                                ? "border-emerald-600 bg-emerald-600 text-white"
                                : "border-[#d3dcd9] bg-white text-[#84928f] hover:border-emerald-400 hover:text-emerald-700"
                            }`}
                          >
                            {checked ? <Check className="h-3.5 w-3.5" /> : boxNum}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    {isActivated ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{t.activated}</span>
                      </span>
                    ) : (
                      <span className="text-[#475654]">{uses} / 5</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={currentExample}
                      dir="ltr"
                      placeholder="Write a sentence where you used it..."
                      onChange={(e) =>
                        setDraftExamples((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      onBlur={() => {
                        if (currentExample !== (row?.exampleUsed ?? "")) {
                          onSaveExampleUsed(item.id, currentExample);
                        }
                      }}
                      className="w-full rounded-lg border border-[#e2e7e5] bg-white px-2.5 py-1.5 text-xs text-[#1f2d2b] placeholder:text-[#84928f] focus:border-[#0f6b64] focus:outline-none"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
