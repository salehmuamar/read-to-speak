import { NextResponse } from "next/server";
import { deleteSession } from "@/db/auth";
import {
  buildClearSessionCookieHeader,
  getSessionCookieFromHeader,
} from "@/lib/auth";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const token = getSessionCookieFromHeader(request.headers.get("cookie"));
    await deleteSession(token);
    return NextResponse.json(
      { ok: true },
      {
        status: 200,
        headers: {
          "Set-Cookie": buildClearSessionCookieHeader(),
        },
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to sign out." },
      { status: 500 },
    );
  }
}
