import { NextResponse } from "next/server";
import { z } from "zod";
import { createUserAccount } from "@/db/auth";
import { buildSessionCookieHeader, SESSION_TTL_DAYS } from "@/lib/auth";

const SignupSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(6).max(128),
});

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const parsed = SignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid name, email, and password (6+ chars)." },
        { status: 400 },
      );
    }

    const result = await createUserAccount(parsed.data);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 409 });
    }

    const maxAge = SESSION_TTL_DAYS * 24 * 60 * 60;
    return NextResponse.json(
      { user: result.user },
      {
        status: 201,
        headers: {
          "Set-Cookie": buildSessionCookieHeader(result.token, maxAge),
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create account." },
      { status: 500 },
    );
  }
}
