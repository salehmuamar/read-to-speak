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
    <div className="space-y-6">
      {isGuestPreview && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#bedcd7] bg-[#eaf4f2] px-4 py-3 text-xs font-semibold text-[#111c1b] print:hidden">
          <span>
            ✨ Free Sample Preview — Explore this full B1 lesson. Create a free account to save your progress and unlock all 36 units, Grammar Library & AI Unit Generator.
          </span>
          <Link
            href={`/account?next=${encodeURIComponent(`/learn/${unit.level}/${unit.id}`)}`}
            className="rounded-xl bg-[#111c1b] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#0f6b64]"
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

      <div className={`space-y-6 ${printOpen ? "hidden" : ""}`}>
        {/* Top Breadcrumb + 45-min Session Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e2e7e5] bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#e2e7e5] text-[#475654] transition hover:bg-[#f3f6f5] hover:text-[#111c1b]"
              aria-label="Back to levels"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-[#0f6b64]">
                <span>{unit.level}</span>
                <span>·</span>
                <span>Unit {unit.label}</span>
                <span>·</span>
                <span>{unit.topic}</span>
              </div>
              <h1 className="text-xl font-bold text-[#111c1b]">{unit.title}</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTimerRunning((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2e7e5] bg-[#f7f9f8] px-3 py-2 text-xs font-semibold text-[#1f2d2b] hover:bg-[#f3f6f5]"
              title="Pause / Resume 45-min session timer"
            >
              <Clock className="h-3.5 w-3.5 text-[#0f6b64]" />
              <span>
                {formatTimer(elapsedSeconds)} / 45:00
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPrintOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d3dcd9] bg-white px-3.5 py-2 text-xs font-semibold text-[#1f2d2b] transition hover:bg-[#f7f9f8]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{t.printUnit}</span>
            </button>
            <button
              type="button"
              onClick={() => setAiOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#111c1b] px-4 py-2 text-xs font-semibold text-[#cce9e4] shadow-sm transition hover:bg-[#0f6b64]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{t.practiceWithAi}</span>
            </button>
          </div>
        </div>

        {/* Unit Rail for same CEFR level */}
        {siblingUnits.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {siblingUnits.map((u) => {
              const active = u.id === unit.id;
              return (
                <Link
                  key={u.id}
                  href={`/learn/${encodeURIComponent(u.level)}/${encodeURIComponent(u.id)}`}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-stone-900 bg-[#111c1b] text-white"
                      : u.track === "review"
                        ? "border-[#9ec8c1] bg-[#eaf4f2] text-[#0f6b64] hover:bg-[#e3f1ef]"
                        : "border-[#e2e7e5] bg-white text-[#475654] hover:border-[#0f6b64]"
                  }`}
                >
                  {u.label} · {u.topic}
                </Link>
              );
            })}
          </div>
        )}

        {/* Phase 1: Input */}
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

        {/* Phase 2: Output Tabs */}
        <section className="space-y-4">
          <div className="flex flex-wrap gap-2 border-b border-[#e2e7e5] pb-3">
            <button
              type="button"
              onClick={() => setActiveTab("vocabulary")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "vocabulary"
                  ? "bg-[#111c1b] text-white"
                  : "bg-white text-[#475654] ring-1 ring-[#e2e7e5] hover:bg-[#f7f9f8]"
              }`}
            >
              {t.tabVocabulary} ({unit.vocabulary.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("tracking")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "tracking"
                  ? "bg-emerald-700 text-white"
                  : "bg-white text-[#475654] ring-1 ring-[#e2e7e5] hover:bg-[#f7f9f8]"
              }`}
            >
              {t.tabWordTracking} ({summary.activatedWords}/{summary.totalWords})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("prompts")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "prompts"
                  ? "bg-[#0f6b64] text-white"
                  : "bg-white text-[#475654] ring-1 ring-[#e2e7e5] hover:bg-[#f7f9f8]"
              }`}
            >
              {t.tabSpeakingPrompts} ({unit.speakingPrompts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("dictation")}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "dictation"
                  ? "bg-[#0f6b64] text-white"
                  : "bg-white text-[#475654] ring-1 ring-[#e2e7e5] hover:bg-[#f7f9f8]"
              }`}
            >
              Listen &amp; Type
            </button>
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
