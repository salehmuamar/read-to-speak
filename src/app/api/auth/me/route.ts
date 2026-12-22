import { NextResponse } from "next/server";
import { getUserBySessionToken, getUserStats } from "@/db/auth";
import { getSessionCookieFromHeader } from "@/lib/auth";

export async function GET(request: Request): Promise<NextResponse> {
  try {
    const token = getSessionCookieFromHeader(request.headers.get("cookie"));
    const user = await getUserBySessionToken(token);
    if (!user) {
      return NextResponse.json({ user: null, stats: null }, { status: 200 });
    }
    const stats = await getUserStats(user.id);
    return NextResponse.json({ user, stats }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to load session." },
      { status: 500 },
    );
  }
}
