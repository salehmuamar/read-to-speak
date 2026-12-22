import { NextResponse } from "next/server";
import { getUserBySessionToken, type PublicUser } from "@/db/auth";
import { getSessionCookieFromHeader } from "@/lib/auth";

export async function requireAuthUser(
  request: Request,
): Promise<
  { user: PublicUser; response?: never } | { user?: never; response: NextResponse }
> {
  const token = getSessionCookieFromHeader(request.headers.get("cookie"));
  const user = await getUserBySessionToken(token);

  if (!user) {
    return {
      response: NextResponse.json(
        { error: "Authentication required. Please sign in or create an account." },
        { status: 401 },
      ),
    };
  }

  return { user };
}
