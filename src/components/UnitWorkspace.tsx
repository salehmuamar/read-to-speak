"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Clock, Printer, Sparkles } from "lucide-react";
import type {
  UnitData,
  UnitProgressRow,
  WordTrackingRow,
} from "@/types/curriculum";
import { computeUnitProgress } from "@/lib/learning-logic";
import { AudioPlayer } from "./AudioPlayer";
import { PassageReader } from "./PassageReader";
import { VocabularySection } from "./VocabularySection";
import { WordTrackingGrid } from "./WordTrackingGrid";
import { SpeakingPrompts } from "./SpeakingPrompts";
import { ListenAndType } from "./ListenAndType";
import { AiStudyPartner } from "./AiStudyPartner";
import { PrintUnitSheet } from "./PrintUnitSheet";
import { useLocale } from "./LocaleProvider";

interface UnitWorkspaceProps {
  unit: UnitData;
  siblingUnits: UnitData[];
}

type StudyTab = "vocabulary" | "tracking" | "prompts" | "dictation";

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function UnitWorkspace({ unit, siblingUnits }: UnitWorkspaceProps) {
  const { t } = useLocale();
  const [activeTab, setActiveTab] = useState<StudyTab>("vocabulary");
  const [progress, setProgress] = useState<UnitProgressRow>({
    unitId: unit.id,
    listenCount: 0,
    shadowCount: 0,
    readingCompleted: false,
    audioCompleted: false,
    sessionSeconds: 0,
    updatedAt: "",
  });
  const [tracking, setTracking] = useState<WordTrackingRow[]>([]);
  const [aiOpen, setAiOpen] = useState<boolean>(false);
  const [printOpen, setPrintOpen] = useState<boolean>(false);
  const [queuedPrompt, setQueuedPrompt] = useState<string | null>(null);
  const [activeCharOffset, setActiveCharOffset] = useState<number>(-1);
  const [jumpRequest, setJumpRequest] = useState<{
    id: number;
    text: string;
    charOffset: number;
  } | null>(null);
  const [timerRunning, setTimerRunning] = useState<boolean>(true);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isGuestPreview, setIsGuestPreview] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/units/${encodeURIComponent(unit.id)}/progress`)
      .then((res) => {
        if (res.status === 401 && active) {
          setIsGuestPreview(true);
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then(
        (
          data: {
            progress?: UnitProgressRow;
            wordTracking?: WordTrackingRow[];
          } | null,
        ) => {
          if (!active || !data) return;
          if (data.progress) {
            setProgress(data.progress);
            setElapsedSeconds(data.progress.sessionSeconds);
          }
          if (data.wordTracking) {
            setTracking(data.wordTracking);
          }
        },
      )
      .catch(() => {
        // Non-fatal initial load
      });
    return () => {
      active = false;
    };
  }, [unit.id]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const patchProgress = async (payload: Record<string, unknown>) => {
    try {
      const res = await fetch(
        `/api/units/${encodeURIComponent(unit.id)}/progress`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        progress: UnitProgressRow;
        wordTracking: WordTrackingRow[];
      };
      setProgress(data.progress);
      setTracking(data.wordTracking);
    } catch {
      // Non-fatal sync error
    }
  };

  const usesByWordId = useMemo(() => {
    const map: Record<string, number> = {};
    for (const row of tracking) {
      map[row.wordId] = row.usesCount;
    }
    return map;
  }, [tracking]);

  const summary = useMemo(
    () =>
      computeUnitProgress(
        unit.vocabulary.map((v) => v.id),
        usesByWordId,
      ),
    [unit.vocabulary, usesByWordId],
  );

  const handleSetWordUses = (wordId: string, nextUses: number) => {
    setTracking((prev) => {
      const exists = prev.some((r) => r.wordId === wordId);
      if (exists) {
        return prev.map((r) =>
          r.wordId === wordId
            ? { ...r, usesCount: nextUses, activated: nextUses >= 5 }
            : r,
        );
      }
      return [
        ...prev,
        {
          unitId: unit.id,
          wordId,
          usesCount: nextUses,
          activated: nextUses >= 5,
          exampleUsed: "",
          updatedAt: new Date().toISOString(),
        },
      ];
    });
    patchProgress({ wordUpdate: { wordId, usesCount: nextUses } });
  };

  const handleSaveExampleUsed = (wordId: string, exampleUsed: string) => {
    patchProgress({ wordUpdate: { wordId, exampleUsed } });
  };

  return (
    <div className="space-y-6 pb-24 print:pb-0">
      {isGuestPreview && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-[#bedcd7] bg-[#eaf4f2] px-4 py-2.5 text-xs font-medium text-[#111c1b] print:hidden">
          <span>
            Free Sample Preview — Explore this full B1 lesson. Create a free account to save progress and unlock all 36 units.
          </span>
          <Link
            href={`/account?next=${encodeURIComponent(`/learn/${unit.level}/${unit.id}`)}`}
            className="rounded-full bg-[#0f6b64] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0b534d]"
          >
            Create Free Account
          </Link>
        </div>
      )}
      <PrintUnitSheet
        unit={unit}
        tracking={tracking}
        open={printOpen}
        onClose={() => setPrintOpen(false)}
      />

      <div className={`space-y-7 ${printOpen ? "hidden" : ""}`}>
        {/* Compact Editorial Unit Header (no heavy outer box) */}
        <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#e2e7e5] pb-5">
          <div className="flex items-start gap-3">
            <Link
              href="/"
              className="mt-1 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#e2e7e5] text-[#475654] transition hover:border-[#0f6b64] hover:text-[#0f6b64]"
              aria-label="Back to levels"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0f6b64]">
                {unit.level} · Unit {unit.label} · {unit.topic}
              </div>
              <h1 className="mt-0.5 font-serif text-3xl font-medium tracking-tight text-[#111c1b] sm:text-4xl">
                {unit.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() => setTimerRunning((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e2e7e5] bg-white px-3.5 py-1.5 text-xs font-semibold tabular-nums text-[#475654] transition hover:border-[#0f6b64] hover:text-[#0f6b64]"
              title="Pause / Resume 45-min session timer"
            >
              <Clock className="h-3.5 w-3.5 text-[#0f6b64]" />
              <span>{formatTimer(elapsedSeconds)} / 45:00</span>
            </button>
            <button
              type="button"
              onClick={() => setPrintOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e2e7e5] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#475654] transition hover:border-[#0f6b64] hover:text-[#111c1b]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{t.printUnit}</span>
            </button>
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111c1b] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#0f6b64]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#cce9e4]" />
              <span>{t.practiceWithAi}</span>
            </button>
          </div>
        </header>

        {/* Minimal Horizontal Unit Switcher */}
        {siblingUnits.length > 1 && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs print:hidden">
            {siblingUnits.map((u) => {
              const active = u.id === unit.id;
              return (
                <Link
                  key={u.id}
                  href={`/learn/${encodeURIComponent(u.level)}/${encodeURIComponent(u.id)}`}
                  className={`border-b-2 pb-1 font-semibold transition ${
                    active
                      ? "border-[#0f6b64] text-[#0f6b64]"
                      : u.track === "review"
                        ? "border-transparent text-[#0f6b64]/80 hover:border-[#bedcd7]"
                        : "border-transparent text-[#687774] hover:text-[#111c1b]"
                  }`}
                >
                  {u.label} · {u.topic}
                </Link>
              );
            })}
          </div>
        )}

        {/* TRUE SPLIT-PANE STUDIO: Left Reading Room | Right Active Workbench */}
        <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
          <div className="lg:sticky lg:top-24">
            <PassageReader
              passage={unit.passage}
              vocabulary={unit.vocabulary}
              grammarFocus={unit.grammarFocus}
              activeCharOffset={activeCharOffset}
              onJumpToOffset={(remainingText, charOffset) =>
                setJumpRequest({
                  id: Date.now(),
                  text: remainingText,
                  charOffset,
                })
              }
            />
          </div>

          <section className="space-y-5">
            {/* Unified Hairline Tabs (every active tab uses #0f6b64 underline!) */}
            <div className="flex flex-wrap items-center gap-5 border-b border-[#e2e7e5] print:hidden">
              {(
                [
                  ["vocabulary", `${t.tabVocabulary} (${unit.vocabulary.length})`],
                  ["tracking", `${t.tabWordTracking} (${summary.activatedWords}/${summary.totalWords})`],
                  ["prompts", `${t.tabSpeakingPrompts} (${unit.speakingPrompts.length})`],
                  ["dictation", "Listen & Type"],
                ] as const
              ).map(([tabKey, label]) => {
                const active = activeTab === tabKey;
                return (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setActiveTab(tabKey)}
                    className={`relative whitespace-nowrap pb-3 text-xs font-semibold transition sm:text-sm ${
                      active
                        ? "text-[#0f6b64]"
                        : "text-[#687774] hover:text-[#111c1b]"
                    }`}
                  >
                    <span>{label}</span>
                    {active && (
                      <span className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-[#0f6b64]" />
                    )}
                  </button>
                );
              })}
            </div>

            {activeTab === "vocabulary" && (
              <VocabularySection vocabulary={unit.vocabulary} />
            )}

            {activeTab === "tracking" && (
              <WordTrackingGrid
                vocabulary={unit.vocabulary}
                tracking={tracking}
                onSetWordUses={handleSetWordUses}
                onSaveExampleUsed={handleSaveExampleUsed}
                onOpenPrint={() => setPrintOpen(true)}
              />
            )}

            {activeTab === "prompts" && (
              <SpeakingPrompts
                prompts={unit.speakingPrompts}
                vocabulary={unit.vocabulary}
                onSendToAi={(promptText) => {
                  setQueuedPrompt(promptText);
                  setAiOpen(true);
                }}
              />
            )}

            {activeTab === "dictation" && (
              <ListenAndType
                passage={unit.passage}
                vocabulary={unit.vocabulary}
              />
            )}
          </section>
        </div>
      </div>

      {/* Slim Docked Studio Audio Transport Bar */}
      <AudioPlayer
        unitTitle={unit.title}
        passage={unit.passage}
        listenCount={progress.listenCount}
        shadowCount={progress.shadowCount}
        audioCompleted={progress.audioCompleted}
        onListenComplete={() => patchProgress({ listenDelta: 1 })}
        onShadowComplete={() => patchProgress({ shadowDelta: 1 })}
        onMarkComplete={() =>
          patchProgress({
            audioCompleted: !progress.audioCompleted,
            sessionSeconds: elapsedSeconds,
          })
        }
        onBoundaryChar={setActiveCharOffset}
        jumpRequest={jumpRequest}
      />

      <AiStudyPartner
        unit={unit}
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        onWordTrackingSync={setTracking}
        queuedPrompt={queuedPrompt}
        onQueuedPromptConsumed={() => setQueuedPrompt(null)}
      />
    </div>
  );
}
