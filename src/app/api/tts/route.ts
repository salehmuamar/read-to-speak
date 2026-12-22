import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { requireAuthUser } from "@/lib/auth-guard";

const ALLOWED_VOICES = [
  "en-US-GuyNeural",
  "en-US-AriaNeural",
  "en-US-JennyNeural",
  "en-GB-RyanNeural",
  "en-GB-SoniaNeural",
] as const;

const TtsRequestSchema = z.object({
  text: z.string().trim().min(1).max(4000),
  voiceId: z.enum(ALLOWED_VOICES).default("en-US-GuyNeural"),
  includeTimings: z.boolean().optional(),
});

export interface WordTiming {
  word: string;
  start: number;
  end: number;
  charOffset: number;
}

type TtsEngine = "elevenlabs" | "kokoro" | "msedge-neural";

const CACHE_DIR = path.join(process.cwd(), "data", "tts-cache");

function ensureCacheDir(): void {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function getCachePaths(
  engineKey: string,
  voiceId: string,
  text: string,
): { audioPath: string; metaPath: string } {
  const hash = crypto
    .createHash("sha256")
    .update(`v4::${engineKey}::${voiceId}::${text}`)
    .digest("hex");
  return {
    audioPath: path.join(CACHE_DIR, `${hash}.mp3`),
    metaPath: path.join(CACHE_DIR, `${hash}.json`),
  };
}

interface RawMetaPayload {
  Metadata?: Array<{
    Type?: string;
    Data?: {
      Offset?: number;
      Duration?: number;
      text?: { Text?: string };
    };
  }>;
}

function extractJsonObjects(streamText: string): RawMetaPayload[] {
  const results: RawMetaPayload[] = [];
  let depth = 0;
  let start = -1;
  let inString = false;
  let escape = false;

  for (let i = 0; i < streamText.length; i += 1) {
    const ch = streamText[i];
    if (inString) {
      if (escape) escape = false;
      else if (ch === "\\") escape = true;
      else if (ch === '"') inString = false;
      continue;
    }

    if (ch === '"') inString = true;
    else if (ch === "{") {
      if (depth === 0) start = i;
      depth += 1;
    } else if (ch === "}") {
      depth -= 1;
      if (depth === 0 && start !== -1) {
        try {
          results.push(
            JSON.parse(streamText.slice(start, i + 1)) as RawMetaPayload,
          );
        } catch {
          // Ignore malformed frame
        }
        start = -1;
      }
    }
  }

  return results;
}

function normalizeForMatch(s: string): string {
  return s.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, "");
}

function tokenizeOriginalWords(
  originalText: string,
): Array<{ norm: string; charOffset: number }> {
  const tokens: Array<{ norm: string; charOffset: number }> = [];
  const regex = /\S+/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(originalText)) !== null) {
    tokens.push({
      norm: normalizeForMatch(match[0]),
      charOffset: match.index,
    });
  }
  return tokens;
}

function parseBoundaryEvents(
  rawChunks: string[],
  originalText: string,
): WordTiming[] {
  const payloads = extractJsonObjects(rawChunks.join(""));
  const originalTokens = tokenizeOriginalWords(originalText);
  const timings: WordTiming[] = [];
  let tokenCursor = 0;

  for (const payload of payloads) {
    const items = payload.Metadata ?? [];
    for (const item of items) {
      if (item.Type !== "WordBoundary") continue;
      const word = item.Data?.text?.Text?.trim();
      const offsetTicks = item.Data?.Offset;
      const durationTicks = item.Data?.Duration;
      if (
        !word ||
        typeof offsetTicks !== "number" ||
        typeof durationTicks !== "number"
      ) {
        continue;
      }

      const normWord = normalizeForMatch(word);
      if (!normWord) continue;

      let matchedIdx = -1;
      const windowEnd = Math.min(originalTokens.length, tokenCursor + 6);
      for (let k = tokenCursor; k < windowEnd; k += 1) {
        if (originalTokens[k].norm === normWord) {
          matchedIdx = k;
          break;
        }
      }

      if (matchedIdx === -1) {
        for (
          let k = tokenCursor;
          k < Math.min(originalTokens.length, tokenCursor + 3);
          k += 1
        ) {
          if (originalTokens[k].norm.includes(normWord)) {
            matchedIdx = k;
            break;
          }
        }
      }

      if (matchedIdx === -1) continue;

      const token = originalTokens[matchedIdx];
      tokenCursor = matchedIdx + 1;
      timings.push({
        word,
        start: offsetTicks / 10_000_000,
        end: (offsetTicks + durationTicks) / 10_000_000,
        charOffset: token.charOffset,
      });
    }
  }

  timings.sort((a, b) => a.start - b.start);
  return timings;
}

async function synthesizeWithElevenLabs(text: string): Promise<Buffer | null> {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) return null;

  const voiceId =
    process.env.ELEVENLABS_VOICE_ID?.trim() || "JBFqnCBsd6RMkjVDRZzb";
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": apiKey,
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_turbo_v2_5",
        voice_settings: { stability: 0.55, similarity_boost: 0.78 },
      }),
    },
  );
  if (!res.ok) return null;
  const arr = await res.arrayBuffer();
  return arr.byteLength > 0 ? Buffer.from(arr) : null;
}

async function synthesizeWithKokoro(text: string): Promise<Buffer | null> {
  const url = process.env.KOKORO_TTS_URL?.trim();
  if (!url) return null;

  const voice = process.env.KOKORO_VOICE_ID?.trim() || "af_heart";
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "kokoro",
      input: text,
      voice,
      response_format: "mp3",
    }),
  });
  if (!res.ok) return null;
  const arr = await res.arrayBuffer();
  return arr.byteLength > 0 ? Buffer.from(arr) : null;
}

async function synthesizeWithEdge(
  text: string,
  voiceId: string,
): Promise<{ audioBuffer: Buffer; timings: WordTiming[] }> {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 10000,
    synthesisTimeoutMs: 25000,
  });

  try {
    await tts.setMetadata(
      voiceId,
      OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3,
      { wordBoundaryEnabled: true },
    );

    const { audioStream, metadataStream } = tts.toStream(text);
    const audioChunks: Buffer[] = [];
    const metaChunks: string[] = [];

    if (metadataStream) {
      metadataStream.on("data", (chunk: Buffer | string) => {
        metaChunks.push(Buffer.isBuffer(chunk) ? chunk.toString("utf8") : chunk);
      });
    }

    for await (const chunk of audioStream) {
      audioChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }

    const audioBuffer = Buffer.concat(audioChunks);
    if (audioBuffer.length === 0) {
      throw new Error("Empty audio stream received from TTS service.");
    }

    const timings = parseBoundaryEvents(metaChunks, text);
    return { audioBuffer, timings };
  } finally {
    tts.close();
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const auth = await requireAuthUser(request);
  if (auth.response) return auth.response;
  try {
    const body: unknown = await request.json();
    const parsed = TtsRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid TTS request payload." },
        { status: 400 },
      );
    }

    const { text, voiceId, includeTimings } = parsed.data;
    ensureCacheDir();

    const activeEngine: TtsEngine = process.env.ELEVENLABS_API_KEY?.trim()
      ? "elevenlabs"
      : process.env.KOKORO_TTS_URL?.trim()
        ? "kokoro"
        : "msedge-neural";

    const { audioPath, metaPath } = getCachePaths(activeEngine, voiceId, text);

    let audioBuffer: Buffer | null = null;
    let timings: WordTiming[] = [];
    let resolvedEngine: TtsEngine = activeEngine;

    if (fs.existsSync(audioPath) && fs.existsSync(metaPath)) {
      audioBuffer = fs.readFileSync(audioPath);
      try {
        timings = JSON.parse(fs.readFileSync(metaPath, "utf8")) as WordTiming[];
      } catch {
        timings = [];
      }
    } else {
      if (activeEngine === "elevenlabs") {
        audioBuffer = await synthesizeWithElevenLabs(text).catch(() => null);
      } else if (activeEngine === "kokoro") {
        audioBuffer = await synthesizeWithKokoro(text).catch(() => null);
      }

      if (!audioBuffer) {
        resolvedEngine = "msedge-neural";
        const edgeRes = await synthesizeWithEdge(text, voiceId);
        audioBuffer = edgeRes.audioBuffer;
        timings = edgeRes.timings;
      }

      try {
        const finalPaths = getCachePaths(resolvedEngine, voiceId, text);
        fs.writeFileSync(finalPaths.audioPath, audioBuffer);
        fs.writeFileSync(finalPaths.metaPath, JSON.stringify(timings));
      } catch {
        // Non-fatal cache write error
      }
    }

    if (includeTimings) {
      return NextResponse.json(
        {
          audioBase64: audioBuffer.toString("base64"),
          mimeType: "audio/mpeg",
          timings,
          engine: resolvedEngine,
        },
        { status: 200 },
      );
    }

    return new NextResponse(new Uint8Array(audioBuffer), {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-TTS-Engine": resolvedEngine,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Neural TTS unavailable; use browser speech fallback." },
      { status: 503 },
    );
  }
}
