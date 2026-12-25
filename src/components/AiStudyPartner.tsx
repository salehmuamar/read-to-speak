"use client";

import { useEffect, useRef, useState } from "react";
import {
  AudioLines,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import type { AiChatMessage, UnitData, WordTrackingRow } from "@/types/curriculum";
import {
  createSpeechRecognizer,
  isSpeechRecognitionSupported,
  speakText,
  type SpeechRecognitionController,
} from "@/lib/speech";
import { useLocale } from "./LocaleProvider";

interface AiStudyPartnerProps {
  unit: UnitData;
  open: boolean;
  onClose: () => void;
  onWordTrackingSync: (rows: WordTrackingRow[]) => void;
  queuedPrompt: string | null;
  onQueuedPromptConsumed: () => void;
}

const STARTER_PROMPTS = [
  "Let's practice this unit",
  "I want to review my vocabulary",
  "Can you quiz me on the speaking prompts?",
  "I finished studying — let's do a full speaking session",
];

export function AiStudyPartner({
  unit,
  open,
  onClose,
  onWordTrackingSync,
  queuedPrompt,
  onQueuedPromptConsumed,
}: AiStudyPartnerProps) {
  const { t } = useLocale();
  const [messages, setMessages] = useState<AiChatMessage[]>([]);
  const [input, setInput] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [mode, setMode] = useState<"gemini" | "openai" | "local">("local");
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [autoSpeak, setAutoSpeak] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const recognizerRef = useRef<SpeechRecognitionController | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    fetch(`/api/ai-partner?unitId=${encodeURIComponent(unit.id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { messages?: AiChatMessage[] } | null) => {
        if (data?.messages) {
          setMessages(data.messages);
        }
      })
      .catch(() => {
        setError("Could not load chat history.");
      });
  }, [open, unit.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string): Promise<void> => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);
    setInput("");

    try {
      const res = await fetch("/api/ai-partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unitId: unit.id, message: trimmed }),
      });
      if (!res.ok) {
        setError("AI request failed. Please try again.");
        setLoading(false);
        return;
      }
      const data = (await res.json()) as {
        userMessage: AiChatMessage;
        assistantMessage: AiChatMessage;
        mode: "gemini" | "openai" | "local";
        wordTracking: WordTrackingRow[];
      };
      setMessages((prev) => [...prev, data.userMessage, data.assistantMessage]);
      setMode(data.mode);
      onWordTrackingSync(data.wordTracking);
      if (autoSpeak) {
        speakText(data.assistantMessage.content, 1);
      }
    } catch {
      setError("Network error while reaching AI Study Partner.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open || !queuedPrompt) return;
    sendMessage(queuedPrompt);
    onQueuedPromptConsumed();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, queuedPrompt]);

  const handleToggleVoice = () => {
    if (isRecording) {
      recognizerRef.current?.stop();
      setIsRecording(false);
      return;
    }

    if (!isSpeechRecognitionSupported()) {
      setError("Voice input requires Chrome or Edge.");
      return;
    }

    setError(null);
    const ctrl = createSpeechRecognizer({
      onTranscript: (finalText, interimText) => {
        setInput(`${finalText} ${interimText}`.trim());
      },
      onEnd: () => setIsRecording(false),
      onError: () => {
        setIsRecording(false);
        setError("Could not capture microphone input.");
      },
    });
    if (ctrl) {
      recognizerRef.current = ctrl;
      setIsRecording(true);
      ctrl.start();
    }
  };

  const handleClear = async () => {
    await fetch(`/api/ai-partner?unitId=${encodeURIComponent(unit.id)}`, {
      method: "DELETE",
    });
    setMessages([]);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/40 backdrop-blur-[1px] print:hidden">
      <div className="flex h-full w-full max-w-lg flex-col bg-[#f3f6f5] shadow-2xl">
        <div className="flex items-start justify-between border-b border-[#e2e7e5] bg-white px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#111c1b] text-[#cce9e4]">
                <Sparkles className="h-4 w-4" />
              </span>
              <h2 className="text-base font-bold text-[#111c1b]">{t.aiTitle}</h2>
            </div>
            <p className="mt-1 text-xs text-[#687774]">{t.aiSubtitle}</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setAutoSpeak((prev) => !prev)}
              title="Toggle voice reply"
              className={`rounded-lg p-2 text-xs transition ${
                autoSpeak
                  ? "bg-[#e3f1ef] text-[#0f6b64]"
                  : "text-[#84928f] hover:bg-[#f3f6f5]"
              }`}
            >
              <AudioLines className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleClear}
              title="Clear conversation"
              className="rounded-lg p-2 text-[#84928f] hover:bg-[#f3f6f5] hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AI Study Partner"
              className="rounded-lg p-2 text-[#687774] hover:bg-[#f3f6f5] hover:text-[#111c1b]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {mode === "local" && (
          <div className="border-b border-[#bedcd7] bg-[#eaf4f2] px-5 py-2 text-[11px] font-medium text-[#0f6b64]">
            {t.aiModeLocal}
          </div>
        )}

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {messages.length === 0 && (
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#687774]">
                Quick Starters
              </p>
              <div className="grid gap-2">
                {STARTER_PROMPTS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => sendMessage(starter)}
                    className="rounded-xl border border-[#e2e7e5] bg-white px-3.5 py-2.5 text-left text-xs font-medium text-[#1f2d2b] shadow-sm transition hover:border-[#0f6b64] hover:bg-[#eaf4f2]"
                    dir="ltr"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                  msg.role === "user"
                    ? "bg-[#111c1b] text-white"
                    : "border border-[#e2e7e5] bg-white text-[#111c1b]"
                }`}
                dir="ltr"
              >
                <p>{msg.content}</p>

                {msg.role === "assistant" && (
                  <div className="mt-2.5 space-y-2 border-t border-[#edf0ef] pt-2.5 text-xs">
                    {msg.detectedWords.length > 0 && (
                      <div className="rounded-lg bg-emerald-50 p-2 text-emerald-900">
                        <div className="font-semibold">{t.aiDetectedWords}:</div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {msg.detectedWords.map((w) => (
                            <span
                              key={w}
                              className="rounded-full bg-emerald-600 px-2 py-0.5 text-[11px] font-semibold text-white"
                            >
                              +1 {w}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.grammarCorrection && (
                      <div className="rounded-lg bg-rose-50 p-2 text-rose-900">
                        <div className="font-semibold">{t.aiGrammarFix}:</div>
                        <p className="mt-0.5">{msg.grammarCorrection}</p>
                      </div>
                    )}

                    {msg.naturalUpgrade && (
                      <div className="rounded-lg bg-[#eaf4f2] p-2 text-[#111c1b]">
                        <div className="font-semibold">{t.aiNaturalUpgrade}:</div>
                        <p className="mt-0.5 italic">&ldquo;{msg.naturalUpgrade}&rdquo;</p>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => speakText(msg.content, 1)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#687774] hover:text-[#111c1b]"
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>Replay Voice</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="text-xs font-medium text-[#687774]">
              Coach is reviewing your sentence...
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
              {error}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="border-t border-[#e2e7e5] bg-white p-4"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleVoice}
              title="Voice Chat"
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition ${
                isRecording
                  ? "animate-pulse bg-rose-600 text-white"
                  : "border border-[#d3dcd9] bg-[#f7f9f8] text-[#475654] hover:border-amber-500 hover:bg-[#eaf4f2]"
              }`}
            >
              {isRecording ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.aiPlaceholder}
              dir="ltr"
              className="flex-1 rounded-xl border border-[#d3dcd9] bg-[#f7f9f8] px-3.5 py-2.5 text-sm text-[#111c1b] focus:border-[#0f6b64] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#111c1b] text-white transition hover:bg-[#0f6b64] disabled:opacity-40"
              aria-label={t.aiSend}
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
