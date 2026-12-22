import { NextResponse } from "next/server";
import { z } from "zod";
import {
  appendAiMessage,
  clearAiMessages,
  getAiMessages,
  getWordTracking,
  upsertWordTracking,
} from "@/db/client";
import { getUnitByIdServer } from "@/data/curriculum";
import { runAiStudyPartner } from "@/lib/ai-coach";
import { requireAuthUser } from "@/lib/auth-guard";

const PostAiSchema = z.object({
  unitId: z.string().min(1).max(120),
  message: z.string().trim().min(1).max(2000),
});

export async function GET(request: Request): Promise<NextResponse> {
  const auth = await requireAuthUser(request);
  if (auth.response) return auth.response;
  try {
    const { searchParams } = new URL(request.url);
    const unitId = searchParams.get("unitId")?.trim();
    if (!unitId) {
      return NextResponse.json(
        { error: "unitId query parameter is required." },
        { status: 400 },
      );
    }
    const messages = await getAiMessages(auth.user.id, unitId);
    return NextResponse.json({ messages });
  } catch {
    return NextResponse.json(
      { error: "Failed to load AI messages." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const auth = await requireAuthUser(request);
  if (auth.response) return auth.response;
  try {
    const body: unknown = await request.json();
    const parsed = PostAiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid message payload." },
        { status: 400 },
      );
    }

    const unit = await getUnitByIdServer(parsed.data.unitId, auth.user.id);
    if (!unit) {
      return NextResponse.json({ error: "Unit not found." }, { status: 404 });
    }

    const userMsg = await appendAiMessage(auth.user.id, {
      unitId: unit.id,
      role: "user",
      content: parsed.data.message,
    });

    const coachResult = await runAiStudyPartner(unit, parsed.data.message);

    // Auto-credit every target word detected in the learner's response
    for (const wordText of coachResult.detectedWords) {
      const vocab = unit.vocabulary.find(
        (v) => v.word.toLowerCase() === wordText.toLowerCase(),
      );
      if (vocab) {
        await upsertWordTracking(auth.user.id, unit.id, vocab.id, {
          increment: true,
          exampleUsed: parsed.data.message.slice(0, 180),
        });
      }
    }

    const assistantMsg = await appendAiMessage(auth.user.id, {
      unitId: unit.id,
      role: "assistant",
      content: coachResult.naturalReply,
      grammarCorrection: coachResult.grammarCorrection,
      naturalUpgrade: coachResult.naturalUpgrade,
      detectedWords: coachResult.detectedWords,
    });

    const wordTracking = await getWordTracking(auth.user.id, unit.id);
    return NextResponse.json({
      userMessage: userMsg,
      assistantMessage: assistantMsg,
      mode: coachResult.mode,
      wordTracking,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to run AI study partner." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request): Promise<NextResponse> {
  const auth = await requireAuthUser(request);
  if (auth.response) return auth.response;
  try {
    const { searchParams } = new URL(request.url);
    const unitId = searchParams.get("unitId")?.trim();
    if (!unitId) {
      return NextResponse.json(
        { error: "unitId query parameter is required." },
        { status: 400 },
      );
    }
    await clearAiMessages(auth.user.id, unitId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to clear AI messages." },
      { status: 500 },
    );
  }
}
