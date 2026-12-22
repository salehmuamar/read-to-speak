export interface NeuralVoiceOption {
  id:
    | "en-US-GuyNeural"
    | "en-US-AriaNeural"
    | "en-US-JennyNeural"
    | "en-GB-RyanNeural"
    | "en-GB-SoniaNeural";
  label: string;
  accent: "US" | "UK";
  style: string;
}

export const NEURAL_VOICES: NeuralVoiceOption[] = [
  {
    id: "en-US-GuyNeural",
    label: "Guy (US · Warm & Confident)",
    accent: "US",
    style: "Confident coach",
  },
  {
    id: "en-US-AriaNeural",
    label: "Aria (US · Natural & Expressive)",
    accent: "US",
    style: "Expressive female",
  },
  {
    id: "en-US-JennyNeural",
    label: "Jenny (US · Clear & Friendly)",
    accent: "US",
    style: "Clear narrator",
  },
  {
    id: "en-GB-RyanNeural",
    label: "Ryan (UK · Studio Male)",
    accent: "UK",
    style: "British confident",
  },
  {
    id: "en-GB-SoniaNeural",
    label: "Sonia (UK · Studio Female)",
    accent: "UK",
    style: "British clear",
  },
];

const VOICE_STORAGE_KEY = "rts-preferred-voice-v2";
const DEFAULT_VOICE_ID: NeuralVoiceOption["id"] = "en-US-GuyNeural";

export function getPreferredVoiceId(): NeuralVoiceOption["id"] {
  if (typeof window === "undefined") return DEFAULT_VOICE_ID;
  const saved = window.localStorage.getItem(VOICE_STORAGE_KEY);
  const match = NEURAL_VOICES.find((v) => v.id === saved);
  return match ? match.id : DEFAULT_VOICE_ID;
}

export function setPreferredVoiceId(id: NeuralVoiceOption["id"]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(VOICE_STORAGE_KEY, id);
}

interface WordTiming {
  word: string;
  start: number;
  end: number;
  charOffset: number;
}

export interface SpeechCallbacks {
  onBoundary?: (charIndex: number) => void;
  onProgress?: (currentTime: number, duration: number) => void;
  onEnd?: () => void;
  onError?: () => void;
  onEngine?: (engine: "neural" | "browser") => void;
  voiceId?: NeuralVoiceOption["id"];
}

let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeAbort: AbortController | null = null;
let activeRafId: number | null = null;
let activeRequestId = 0;

export function seekSpeech(timeSec: number): void {
  if (!activeAudio || !Number.isFinite(activeAudio.duration)) return;
  const clamped = Math.max(0, Math.min(activeAudio.duration, timeSec));
  activeAudio.currentTime = clamped;
}

export function setSpeechRate(rate: number): void {
  if (!activeAudio) return;
  activeAudio.preservesPitch = true;
  activeAudio.playbackRate = Math.max(0.5, Math.min(2, rate));
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeech(): void {
  activeRequestId += 1;
  if (activeRafId !== null && typeof window !== "undefined") {
    window.cancelAnimationFrame(activeRafId);
    activeRafId = null;
  }
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.src = "";
    activeAudio = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function pickEnglishVoice(
  preferredAccent: "US" | "UK" = "US",
): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  const targetLang = preferredAccent === "UK" ? /en[-_]GB/i : /en[-_]US/i;
  const preferred =
    voices.find(
      (v) =>
        targetLang.test(v.lang) &&
        /natural|neural|andrew|brian|aria|ryan|sonia|online/i.test(v.name),
    ) ??
    voices.find(
      (v) => targetLang.test(v.lang) && /google|samantha|daniel|mark/i.test(v.name),
    ) ??
    voices.find((v) => targetLang.test(v.lang)) ??
    voices.find((v) => /^en/i.test(v.lang));

  return preferred ?? null;
}

function speakWithBrowserFallback(
  text: string,
  rate: number,
  callbacks: SpeechCallbacks,
  requestId: number,
): boolean {
  if (!isSpeechSynthesisSupported() || !text.trim()) return false;
  if (requestId !== activeRequestId) return false;

  callbacks.onEngine?.("browser");
  const voiceId = callbacks.voiceId ?? getPreferredVoiceId();
  const accent = voiceId.startsWith("en-GB") ? "UK" : "US";

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = accent === "UK" ? "en-GB" : "en-US";
  utterance.rate = Math.max(0.5, Math.min(2, rate * 0.94));
  utterance.pitch = 0.98;
  const voice = pickEnglishVoice(accent);
  if (voice) {
    utterance.voice = voice;
  }

  utterance.onboundary = (event) => {
    if (requestId === activeRequestId && typeof event.charIndex === "number") {
      callbacks.onBoundary?.(event.charIndex);
    }
  };
  utterance.onend = () => {
    if (requestId === activeRequestId) {
      callbacks.onBoundary?.(-1);
      callbacks.onEnd?.();
    }
  };
  utterance.onerror = () => {
    if (requestId === activeRequestId) callbacks.onError?.();
  };

  window.speechSynthesis.speak(utterance);
  return true;
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mimeType });
}

function findActiveTimingIndex(
  timings: WordTiming[],
  currentTimeSec: number,
): number {
  let lo = 0;
  let hi = timings.length - 1;
  let best = -1;

  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (timings[mid].start <= currentTimeSec) {
      best = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return best;
}

export function speakText(
  text: string,
  rate = 1,
  callbacks: SpeechCallbacks = {},
): boolean {
  if (typeof window === "undefined" || !text.trim()) return false;

  stopSpeech();
  const requestId = activeRequestId;
  const voiceId = callbacks.voiceId ?? getPreferredVoiceId();
  const controller = new AbortController();
  activeAbort = controller;

  fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, voiceId, includeTimings: true }),
    signal: controller.signal,
  })
    .then(async (res) => {
      if (!res.ok) {
        throw new Error(`TTS HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        audioBase64: string;
        mimeType: string;
        timings: WordTiming[];
      };
      if (requestId !== activeRequestId) return;

      const blob = base64ToBlob(data.audioBase64, data.mimeType || "audio/mpeg");
      const url = URL.createObjectURL(blob);
      activeObjectUrl = url;
      const audio = new Audio(url);
      audio.preservesPitch = true;
      audio.playbackRate = Math.max(0.5, Math.min(2, rate));
      activeAudio = audio;
      callbacks.onEngine?.("neural");

      const timings = Array.isArray(data.timings) ? data.timings : [];
      let lastEmittedOffset = -1;

      const syncLoop = () => {
        if (requestId !== activeRequestId || !activeAudio) return;
        const nowSec = activeAudio.currentTime;
        if (Number.isFinite(activeAudio.duration) && activeAudio.duration > 0) {
          callbacks.onProgress?.(nowSec, activeAudio.duration);
        }

        if (timings.length > 0) {
          const idx = findActiveTimingIndex(timings, nowSec);
          if (idx >= 0) {
            const offset = timings[idx].charOffset;
            if (offset !== lastEmittedOffset) {
              lastEmittedOffset = offset;
              callbacks.onBoundary?.(offset);
            }
          }
        }

        if (!activeAudio.paused && !activeAudio.ended) {
          activeRafId = window.requestAnimationFrame(syncLoop);
        }
      };

      audio.onplay = () => {
        if (requestId !== activeRequestId) return;
        if (activeRafId !== null) window.cancelAnimationFrame(activeRafId);
        activeRafId = window.requestAnimationFrame(syncLoop);
      };

      audio.onended = () => {
        if (requestId !== activeRequestId) return;
        if (activeRafId !== null) {
          window.cancelAnimationFrame(activeRafId);
          activeRafId = null;
        }
        callbacks.onBoundary?.(-1);
        callbacks.onEnd?.();
      };

      audio.onerror = () => {
        if (requestId !== activeRequestId) return;
        speakWithBrowserFallback(text, rate, callbacks, requestId);
      };

      await audio.play();
    })
    .catch((err: unknown) => {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      if (requestId !== activeRequestId) return;
      speakWithBrowserFallback(text, rate, callbacks, requestId);
    });

  return true;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly [index: number]: { readonly transcript: string };
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionController {
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionConstructor {
  new (): {
    lang: string;
    continuous: boolean;
    interimResults: boolean;
    onresult: ((event: SpeechRecognitionEventLike) => void) | null;
    onerror: (() => void) | null;
    onend: (() => void) | null;
    start: () => void;
    stop: () => void;
  };
}

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function createSpeechRecognizer(handlers: {
  onTranscript: (finalText: string, interimText: string) => void;
  onEnd: () => void;
  onError: () => void;
}): SpeechRecognitionController | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = "en-US";
  recognition.continuous = true;
  recognition.interimResults = true;

  let accumulatedFinal = "";

  recognition.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i += 1) {
      const result = event.results[i];
      const text = result[0]?.transcript ?? "";
      if (result.isFinal) {
        accumulatedFinal = `${accumulatedFinal} ${text}`.trim();
      } else {
        interim = `${interim} ${text}`.trim();
      }
    }
    handlers.onTranscript(accumulatedFinal, interim);
  };

  recognition.onerror = () => handlers.onError();
  recognition.onend = () => handlers.onEnd();

  return {
    start: () => {
      accumulatedFinal = "";
      recognition.start();
    },
    stop: () => recognition.stop(),
  };
}
