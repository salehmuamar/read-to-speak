import { NextResponse } from "next/server";
import { z } from "zod";
import { loginUserAccount } from "@/db/auth";
import { buildSessionCookieHeader, SESSION_TTL_DAYS } from "@/lib/auth";

const LoginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(128),
});

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body: unknown = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 },
      );
    }

    const result = await loginUserAccount(parsed.data);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 401 });
    }

    const maxAge = SESSION_TTL_DAYS * 24 * 60 * 60;
    return NextResponse.json(
      { user: result.user },
      {
        status: 200,
        headers: {
          "Set-Cookie": buildSessionCookieHeader(result.token, maxAge),
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to sign in." },
      { status: 500 },
    );
  }
}
