"use client";

import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Headphones,
  Loader2,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  getPreferredVoiceId,
  NEURAL_VOICES,
  seekSpeech,
  setPreferredVoiceId,
  setSpeechRate,
  speakText,
  stopSpeech,
  type NeuralVoiceOption,
} from "@/lib/speech";
import { useLocale } from "./LocaleProvider";

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

interface AudioPlayerProps {
  unitTitle: string;
  passage: string[];
  listenCount: number;
  shadowCount: number;
  audioCompleted: boolean;
  onListenComplete: () => void;
  onShadowComplete: () => void;
  onMarkComplete: () => void;
  onBoundaryChar: (charIndex: number) => void;
  jumpRequest: { id: number; text: string; charOffset: number } | null;
}

const SPEEDS = [0.75, 1, 1.25] as const;
const REPEATS = [1, 2, 3, 5] as const;

export function AudioPlayer({
  unitTitle,
  passage,
  listenCount,
  shadowCount,
  audioCompleted,
  onListenComplete,
  onShadowComplete,
  onMarkComplete,
  onBoundaryChar,
  jumpRequest,
}: AudioPlayerProps) {
  const { locale, t } = useLocale();
  const [speed, setSpeed] = useState<number>(1);
  const [repeatTarget, setRepeatTarget] = useState<number>(1);
  const [currentLoop, setCurrentLoop] = useState<number>(0);
  const [voiceId, setVoiceId] = useState<NeuralVoiceOption["id"]>(
    "en-US-GuyNeural",
  );
  const [engineUsed, setEngineUsed] = useState<"neural" | "browser" | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [isShadowing, setIsShadowing] = useState<boolean>(false);
  const [shadowSentenceIdx, setShadowSentenceIdx] = useState<number>(0);
  const [shadowCountdown, setShadowCountdown] = useState<number>(0);

  const shadowTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cancelledRef = useRef<boolean>(false);
  const speedRef = useRef<number>(1);
  const repeatTargetRef = useRef<number>(1);
  const loopIndexRef = useRef<number>(1);
  const fullText = passage.join(" ");

  const sentences = passage
    .flatMap((p) => p.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [p])
    .map((s) => s.trim())
    .filter(Boolean);

  useEffect(() => {
    setVoiceId(getPreferredVoiceId());
  }, []);

  const clearTimers = () => {
    if (shadowTimerRef.current) {
      clearInterval(shadowTimerRef.current);
      shadowTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      clearTimers();
      stopSpeech();
    };
  }, []);

  const playFrom = (
    textToSpeak: string,
    baseOffset: number,
    loopIndex: number,
    selectedVoice = voiceId,
  ) => {
    cancelledRef.current = false;
    loopIndexRef.current = loopIndex;
    setCurrentLoop(loopIndex);
    setIsPlaying(true);
    setIsLoading(true);
    setIsShadowing(false);
    clearTimers();

    const ok = speakText(textToSpeak, speedRef.current, {
      voiceId: selectedVoice,
      onEngine: (engine) => {
        setEngineUsed(engine);
        setIsLoading(false);
      },
      onBoundary: (charIdx) =>
        onBoundaryChar(charIdx < 0 ? -1 : baseOffset + charIdx),
      onProgress: (cur, dur) => {
        setCurrentTime(cur);
        setDuration(dur);
      },
      onEnd: () => {
        if (cancelledRef.current) return;
        setIsLoading(false);
        onListenComplete();
        if (loopIndexRef.current < repeatTargetRef.current) {
          playFrom(fullText, 0, loopIndexRef.current + 1, selectedVoice);
        } else {
          setIsPlaying(false);
          setCurrentLoop(0);
          loopIndexRef.current = 1;
          setCurrentTime(0);
          onBoundaryChar(-1);
        }
      },
      onError: () => {
        setIsLoading(false);
        setIsPlaying(false);
        setCurrentLoop(0);
      },
    });

    if (!ok) {
      setIsLoading(false);
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    if (!jumpRequest) return;
    setCurrentLoop(1);
    playFrom(jumpRequest.text, jumpRequest.charOffset, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jumpRequest?.id]);

  const handleTogglePlay = () => {
    if (isPlaying || isShadowing) {
      cancelledRef.current = true;
      clearTimers();
      stopSpeech();
      setIsLoading(false);
      setIsPlaying(false);
      setIsShadowing(false);
      setShadowCountdown(0);
      return;
    }
    setCurrentLoop(1);
    playFrom(fullText, 0, 1);
  };

  const handleRestart = () => {
    cancelledRef.current = true;
    clearTimers();
    stopSpeech();
    setCurrentLoop(1);
    playFrom(fullText, 0, 1);
  };

  const runShadowSentence = (idx: number) => {
    if (cancelledRef.current || idx >= sentences.length) {
      setIsShadowing(false);
      setIsPlaying(false);
      setIsLoading(false);
      setShadowCountdown(0);
      if (idx >= sentences.length) {
        onShadowComplete();
      }
      return;
    }

    setShadowSentenceIdx(idx);
    setShadowCountdown(0);
    setIsLoading(true);
    speakText(sentences[idx], speed, {
      voiceId,
      onEngine: (engine) => {
        setEngineUsed(engine);
        setIsLoading(false);
      },
      onEnd: () => {
        if (cancelledRef.current) return;
        let left = 3;
        setShadowCountdown(left);
        shadowTimerRef.current = setInterval(() => {
          left -= 1;
          setShadowCountdown(left);
          if (left <= 0) {
            clearTimers();
            runShadowSentence(idx + 1);
          }
        }, 1000);
      },
      onError: () => {
        setIsLoading(false);
        setIsShadowing(false);
        setIsPlaying(false);
      },
    });
  };

  const handleToggleShadow = () => {
    if (isShadowing) {
      cancelledRef.current = true;
      clearTimers();
      stopSpeech();
      setIsLoading(false);
      setIsShadowing(false);
      setIsPlaying(false);
      setShadowCountdown(0);
      return;
    }
    cancelledRef.current = false;
    setIsPlaying(true);
    setIsShadowing(true);
    runShadowSentence(0);
  };

  return (
    <section className="rounded-2xl border border-[#e2e7e5] bg-white p-5 shadow-sm print:hidden">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0f6b64]">
            <span className="inline-flex items-center gap-1.5">
              <Headphones className="h-3.5 w-3.5" />
              <span>{t.nowListening}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold normal-case tracking-normal text-emerald-800 ring-1 ring-emerald-200">
              <Sparkles className="h-3 w-3" />
              <span>
                {engineUsed === "browser"
                  ? locale === "ar"
                    ? "صوت المتصفح (بديل)"
                    : "Browser Voice Fallback"
                  : locale === "ar"
                    ? "صوت بشري Neural HD"
                    : "Neural HD Voice"}
              </span>
            </span>
          </div>
          <h2 className="mt-1 font-serif text-xl font-semibold text-[#111c1b]">
            {unitTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[#687774]">{t.listenTip}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-[#eaf4f2] px-3 py-1 font-semibold text-[#0f6b64] ring-1 ring-[#bedcd7]">
            Listens: {listenCount} / 5
          </span>
          <span className="rounded-full bg-[#eaf4f2] px-3 py-1 font-semibold text-[#0f6b64] ring-1 ring-[#bedcd7]">
            Shadow: {shadowCount}
          </span>
          <button
            type="button"
            onClick={onMarkComplete}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold transition ${
              audioCompleted
                ? "bg-emerald-600 text-white"
                : "border border-[#d3dcd9] bg-white text-[#475654] hover:border-emerald-500 hover:text-emerald-700"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>
              {audioCompleted ? t.audioCompletedBadge : t.finishAudioComplete}
            </span>
          </button>
        </div>
      </div>

      {/* Circular Play Button + Draggable Seek Timeline Bar + Restart Icon */}
      <div className="mt-5 flex items-center gap-4" dir="ltr">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying && !isShadowing ? "Pause audio" : "Play audio"}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white shadow-sm ring-4 ring-[#bedcd7]/80 transition hover:bg-teal-800"
        >
          {isLoading && !isShadowing ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : isPlaying && !isShadowing ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          )}
        </button>

        <div className="flex-1">
          <input
            type="range"
            min={0}
            max={duration > 0 ? duration : 100}
            step={0.1}
            value={duration > 0 ? Math.min(currentTime, duration) : 0}
            disabled={duration <= 0 || isShadowing}
            onChange={(e) => {
              const nextSec = Number(e.target.value);
              setCurrentTime(nextSec);
              seekSpeech(nextSec);
            }}
            aria-label="Audio timeline"
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-stone-200 accent-teal-700 disabled:cursor-default disabled:opacity-60"
            style={
              duration > 0
                ? {
                    background: `linear-gradient(to right, #0f766e ${(currentTime / duration) * 100}%, #e7e5e4 ${(currentTime / duration) * 100}%)`,
                  }
                : undefined
            }
          />
          <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] font-medium tabular-nums text-[#687774]">
            <span>{formatTime(currentTime)}</span>
            <span>{duration > 0 ? formatTime(duration) : "--:--"}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRestart}
          title={t.restart}
          aria-label={t.restart}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e2e7e5] bg-white text-teal-800 transition hover:border-teal-400 hover:bg-teal-50"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleToggleShadow}
          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            isShadowing
              ? "bg-[#0f6b64] text-white"
              : "border border-sky-300 bg-[#eaf4f2] text-[#0f6b64] hover:bg-sky-100"
          }`}
        >
          <Repeat className="h-3.5 w-3.5" />
          <span>{isShadowing ? t.shadowStop : t.shadowMode}</span>
        </button>

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:underline"
        >
          <Repeat className="h-3.5 w-3.5" />
          <span>{locale === "ar" ? "إعادة من البداية" : "Repeat from the beginning"}</span>
        </button>

        {currentLoop > 0 && isPlaying && !isShadowing && (
          <span className="text-xs font-medium text-[#687774]">
            Loop {currentLoop} / {repeatTarget}
          </span>
        )}
      </div>

      {isShadowing && (
        <div className="mt-4 rounded-xl border border-[#bedcd7] bg-[#eaf4f2]/70 p-3.5 text-sm text-sky-950">
          <div className="flex items-center justify-between text-xs font-semibold text-[#0f6b64]">
            <span>
              Shadowing sentence {shadowSentenceIdx + 1} / {sentences.length}
            </span>
            <span>
              {isLoading
                ? "Loading studio voice..."
                : shadowCountdown > 0
                  ? `Repeat aloud now... (${shadowCountdown}s)`
                  : "Listen carefully..."}
            </span>
          </div>
          <p className="mt-1.5 font-medium" dir="ltr">
            {sentences[shadowSentenceIdx]}
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#edf0ef] pt-4 text-xs">
        <div className="flex items-center gap-2">
          <label htmlFor="voice-select" className="font-semibold text-[#475654]">
            {locale === "ar" ? "الصوت:" : "Voice:"}
          </label>
          <select
            id="voice-select"
            value={voiceId}
            onChange={(e) => {
              const next = e.target.value as NeuralVoiceOption["id"];
              setVoiceId(next);
              setPreferredVoiceId(next);
              if (isPlaying && !isShadowing) {
                playFrom(fullText, 0, loopIndexRef.current, next);
              }
            }}
            dir="ltr"
            className="rounded-lg border border-[#e2e7e5] bg-[#f7f9f8] px-2.5 py-1.5 text-xs font-semibold text-[#1f2d2b] focus:border-[#0f6b64] focus:outline-none"
          >
            {NEURAL_VOICES.map((voice) => (
              <option key={voice.id} value={voice.id}>
                {voice.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#475654]">{t.speed}:</span>
            <div className="flex rounded-lg bg-[#f3f6f5] p-0.5">
              {SPEEDS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setSpeed(option);
                    speedRef.current = option;
                    setSpeechRate(option);
                  }}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    speed === option
                      ? "bg-white text-[#111c1b] shadow-sm"
                      : "text-[#475654] hover:text-[#111c1b]"
                  }`}
                >
                  {option}x
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#475654]">{t.repeat}:</span>
            <div className="flex rounded-lg bg-[#f3f6f5] p-0.5">
              {REPEATS.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setRepeatTarget(option);
                    repeatTargetRef.current = option;
                  }}
                  className={`rounded-md px-2.5 py-1 font-semibold transition ${
                    repeatTarget === option
                      ? "bg-white text-[#111c1b] shadow-sm"
                      : "text-[#475654] hover:text-[#111c1b]"
                  }`}
                >
                  {option}x
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-[#687774]">{t.quickTip}</p>
    </section>
  );
}
