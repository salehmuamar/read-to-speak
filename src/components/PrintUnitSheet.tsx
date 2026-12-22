"use client";

import { Printer, X } from "lucide-react";
import type { UnitData, WordTrackingRow } from "@/types/curriculum";
import { useLocale } from "./LocaleProvider";

interface PrintUnitSheetProps {
  unit: UnitData;
  tracking: WordTrackingRow[];
  open: boolean;
  onClose: () => void;
}

export function PrintUnitSheet({
  unit,
  tracking,
  open,
  onClose,
}: PrintUnitSheetProps) {
  const { t } = useLocale();
  if (!open) return null;

  const rowMap = new Map(tracking.map((r) => [r.wordId, r]));

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-white p-6 print:static print:inset-auto print:p-0">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between border-b border-stone-200 pb-4 print:hidden">
          <h2 className="text-lg font-bold text-stone-900">{t.printSheetTitle}</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800"
            >
              <Printer className="h-4 w-4" />
              <span>{t.printNow}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
            >
              <X className="h-4 w-4" />
              <span>{t.backToUnit}</span>
            </button>
          </div>
        </div>

        <article className="space-y-6 text-stone-900" dir="ltr">
          <header className="border-b-2 border-stone-900 pb-3">
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-stone-500">
              <span>Read to Speak · {unit.level}</span>
              <span>Unit {unit.label} · {unit.topic}</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold">{unit.title}</h1>
            <p className="mt-1 text-xs text-stone-600">
              Grammar Focus: {unit.grammarFocus.title}
            </p>
          </header>

          <section>
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              1. Reading Passage
            </h2>
            <div className="mt-2 space-y-2 text-sm leading-7">
              {unit.passage.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              2. Word-Tracking Grid (5 Real Uses = Activated)
            </h2>
            <table className="mt-2 w-full border-collapse border border-stone-300 text-xs">
              <thead>
                <tr className="bg-stone-100">
                  <th className="border border-stone-300 px-2 py-1.5 text-left">Word</th>
                  <th className="border border-stone-300 px-2 py-1.5 text-left">POS</th>
                  <th className="border border-stone-300 px-2 py-1.5 text-left">Meaning</th>
                  <th className="border border-stone-300 px-2 py-1.5 text-center">1 2 3 4 5</th>
                  <th className="border border-stone-300 px-2 py-1.5 text-left">Example I used it</th>
                </tr>
              </thead>
              <tbody>
                {unit.vocabulary.map((item) => {
                  const row = rowMap.get(item.id);
                  const uses = row?.usesCount ?? 0;
                  return (
                    <tr key={item.id}>
                      <td className="border border-stone-300 px-2 py-1.5 font-bold">
                        {item.word}
                      </td>
                      <td className="border border-stone-300 px-2 py-1.5 text-stone-600">
                        {item.partOfSpeech}
                      </td>
                      <td className="border border-stone-300 px-2 py-1.5">
                        {item.meaning}
                      </td>
                      <td className="border border-stone-300 px-2 py-1.5 text-center tracking-widest">
                        {[1, 2, 3, 4, 5].map((n) => (uses >= n ? "☑" : "☐")).join(" ")}
                      </td>
                      <td className="border border-stone-300 px-2 py-1.5">
                        {row?.exampleUsed ?? ""}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          <section>
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              3. Speaking Prompts
            </h2>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
              {unit.speakingPrompts.map((prompt, idx) => (
                <li key={idx}>{prompt}</li>
              ))}
            </ol>
          </section>

          <footer className="flex items-center justify-between border-t border-stone-300 pt-3 text-[11px] text-stone-500">
            <span>Saleh Muamar · linkedin.com/in/saleh-muamar</span>
            <span>WhatsApp: +962 78 041 6659</span>
          </footer>
        </article>
      </div>
    </div>
  );
}
