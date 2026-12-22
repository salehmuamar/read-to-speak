"use client";

import { useRef, useState } from "react";
import { Mic, MicOff, Sparkles, Volume2, Award } from "lucide-react";
import type { VocabItem } from "@/types/curriculum";
import { detectTargetWords } from "@/lib/learning-logic";
import {
  evaluatePronunciation,
  type PronunciationReport,
} from "@/lib/pronunciation";
import {
  createSpeechRecognizer,
  isSpeechRecognitionSupported,
  speakText,
  type SpeechRecognitionController,
} from "@/lib/speech";
import { useLocale } from "./LocaleProvider";

interface SpeakingPromptsProps {
  prompts: string[];
  vocabulary: VocabItem[];
  onSendToAi: (text: string) => void;
}

export function SpeakingPrompts({
  prompts,
  vocabulary,
  onSendToAi,
}: SpeakingPromptsProps) {
  const { t } = useLocale();
  const [activePromptIdx, setActivePromptIdx] = useState<number | null>(null);
  const [transcript, setTranscript] = useState<string>("");
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [pronReport, setPronReport] = useState<PronunciationReport | null>(null);
  const recognizerRef = useRef<SpeechRecognitionController | null>(null);

  const detected = detectTargetWords(transcript, vocabulary);

  const handleToggleRecord = (idx: number) => {
    if (isRecording && activePromptIdx === idx) {
      recognizerRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setVoiceError(
        "Voice recognition is not supported in this browser. Try Chrome/Edge or use the AI Study Partner text input.",
      );
      return;
    }

    setVoiceError(null);
    setPronReport(null);
    setActivePromptIdx(idx);
    setTranscript("");

    const ctrl = createSpeechRecognizer({
      onTranscript: (finalText, interimText) => {
        setTranscript(`${finalText} ${interimText}`.trim());
      },
      onEnd: () => setIsRecording(false),
      onError: () => {
        setIsRecording(false);
        setVoiceError("Could not capture microphone input. Check mic permissions.");
      },
    });

    if (ctrl) {
      recognizerRef.current = ctrl;
      setIsRecording(true);
      ctrl.start();
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-600">{t.promptsInstruction}</p>

      {voiceError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
          {voiceError}
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {prompts.map((prompt, idx) => {
          const recordingThis = isRecording && activePromptIdx === idx;
          return (
            <div
              key={idx}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-xs font-bold text-amber-900">
                  0{idx + 1}
                </span>
                <p className="text-sm font-medium leading-relaxed text-stone-900" dir="ltr">
                  {prompt}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-stone-100 pt-3 print:hidden">
                <button
                  type="button"
                  onClick={() => speakText(prompt, 0.95)}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Listen</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleRecord(idx)}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    recordingThis
                      ? "bg-rose-600 text-white"
                      : "bg-stone-900 text-white hover:bg-stone-800"
                  }`}
                >
                  {recordingThis ? (
                    <MicOff className="h-3.5 w-3.5" />
                  ) : (
                    <Mic className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {recordingThis ? t.voiceRecordStop : t.voiceRecordStart}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onSendToAi(`Let's practice this prompt: "${prompt}"`)}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>AI</span>
                </button>
              </div>

              {activePromptIdx === idx && transcript && (
                <div className="mt-3 rounded-xl bg-stone-50 p-3 text-xs text-stone-800" dir="ltr">
                  <p className="font-medium">&ldquo;{transcript}&rdquo;</p>
                  {detected.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {detected.map((w) => (
                        <span
                          key={w}
                          className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800"
                        >
                          ✓ {w}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onSendToAi(transcript)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-emerald-800"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>Get AI Feedback &amp; Credit Words</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPronReport(evaluatePronunciation(prompt, transcript))
                      }
                      className="inline-flex items-center gap-1 rounded-lg bg-sky-700 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-sky-800"
                    >
                      <Award className="h-3 w-3" />
                      <span>Pronunciation Score</span>
                    </button>
                  </div>

                  {pronReport && (
                    <div className="mt-3 space-y-2 rounded-lg border border-sky-200 bg-sky-50/70 p-2.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-sky-900">
                        <span>Pronunciation Clarity</span>
                        <span>{pronReport.overallScore}%</span>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {pronReport.words.map((item, wIdx) => (
                          <span
                            key={wIdx}
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              item.status === "clear"
                                ? "bg-emerald-100 text-emerald-900"
                                : item.status === "close"
                                  ? "bg-amber-100 text-amber-900"
                                  : "bg-stone-200 text-stone-600"
                            }`}
                          >
                            {item.expected}
                          </span>
                        ))}
                      </div>
                      {pronReport.coachingTips.length > 0 && (
                        <ul className="space-y-1 text-[10px] text-sky-950">
                          {pronReport.coachingTips.map((tip, tIdx) => (
                            <li key={tIdx}>• {tip}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
