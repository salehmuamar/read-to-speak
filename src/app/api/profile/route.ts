import { NextResponse } from "next/server";
import { z } from "zod";
import { getUserProfile, updateUserProfile } from "@/db/client";

const PatchProfileSchema = z.object({
  currentLevel: z.enum(["A2", "B1", "B1+", "B2", "B2+", "C1"]).optional(),
  locale: z.enum(["en", "ar"]).optional(),
  incrementSessions: z.boolean().optional(),
});

export async function GET(): Promise<NextResponse> {
  try {
    const profile = getUserProfile();
    return NextResponse.json({ profile });
  } catch {
    return NextResponse.json(
      { error: "Failed to load user profile." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const parsed = PatchProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid profile payload." },
        { status: 400 },
      );
    }
    const profile = updateUserProfile(parsed.data);
    return NextResponse.json({ profile });
  } catch {
    return NextResponse.json(
      { error: "Failed to update user profile." },
      { status: 500 },
    );
  }
}
