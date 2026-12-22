import { NextResponse } from "next/server";
import { z } from "zod";
import { listCustomUnits, saveCustomUnit } from "@/db/client";
import { generateCustomUnit } from "@/lib/ai-coach";
import { requireAuthUser } from "@/lib/auth-guard";

const GenerateUnitSchema = z.object({
  level: z.enum(["A2", "B1", "B1+", "B2", "B2+", "C1"]),
  topic: z.string().trim().min(2).max(80),
});

export async function GET(request: Request): Promise<NextResponse> {
  const auth = await requireAuthUser(request);
  if (auth.response) return auth.response;
  try {
    const units = await listCustomUnits({ userId: auth.user.id });
    return NextResponse.json({ units });
  } catch {
    return NextResponse.json(
      { error: "Failed to list custom units." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request): Promise<NextResponse> {
  const auth = await requireAuthUser(request);
  if (auth.response) return auth.response;
  try {
    const body: unknown = await request.json();
    const parsed = GenerateUnitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid CEFR level and topic (2-80 characters)." },
        { status: 400 },
      );
    }

    const result = await generateCustomUnit(parsed.data.level, parsed.data.topic);
    await saveCustomUnit(auth.user.id, result.unit);
    return NextResponse.json({ unit: result.unit, mode: result.mode });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate custom unit." },
      { status: 500 },
    );
  }
}
