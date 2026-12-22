import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getUnitProgress,
  getWordTracking,
  upsertUnitProgress,
  upsertWordTracking,
} from "@/db/client";
import { requireAuthUser } from "@/lib/auth-guard";

const PatchProgressSchema = z.object({
  listenDelta: z.number().int().min(0).max(5).optional(),
  shadowDelta: z.number().int().min(0).max(5).optional(),
  readingCompleted: z.boolean().optional(),
  audioCompleted: z.boolean().optional(),
  sessionSeconds: z.number().int().min(0).max(86400).optional(),
  wordUpdate: z
    .object({
      wordId: z.string().min(1).max(120),
      usesCount: z.number().int().min(0).max(5).optional(),
      increment: z.boolean().optional(),
      exampleUsed: z.string().max(400).optional(),
    })
    .optional(),
});

export async function GET(
  request: Request,
  context: { params: Promise<{ unitId: string }> },
): Promise<NextResponse> {
  const auth = await requireAuthUser(request);
  if (auth.response) return auth.response;
  try {
    const { unitId } = await context.params;
    const progress = await getUnitProgress(auth.user.id, unitId);
    const wordTracking = await getWordTracking(auth.user.id, unitId);
    return NextResponse.json({ progress, wordTracking });
  } catch {
    return NextResponse.json(
      { error: "Failed to load unit progress." },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ unitId: string }> },
): Promise<NextResponse> {
  const auth = await requireAuthUser(request);
  if (auth.response) return auth.response;
  try {
    const { unitId } = await context.params;
    const body: unknown = await request.json();
    const parsed = PatchProgressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid progress payload." },
        { status: 400 },
      );
    }

    const { wordUpdate, ...unitPatch } = parsed.data;
    const progress =
      Object.keys(unitPatch).length > 0
        ? await upsertUnitProgress(auth.user.id, unitId, unitPatch)
        : await getUnitProgress(auth.user.id, unitId);

    if (wordUpdate) {
      await upsertWordTracking(auth.user.id, unitId, wordUpdate.wordId, {
        usesCount: wordUpdate.usesCount,
        increment: wordUpdate.increment,
        exampleUsed: wordUpdate.exampleUsed,
      });
    }

    const wordTracking = await getWordTracking(auth.user.id, unitId);
    return NextResponse.json({ progress, wordTracking });
  } catch {
    return NextResponse.json(
      { error: "Failed to update unit progress." },
      { status: 500 },
    );
  }
}
