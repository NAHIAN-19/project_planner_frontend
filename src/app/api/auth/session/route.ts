import { NextResponse, type NextRequest } from "next/server";
import { clearSession, getAccessToken, readUser, setSession } from "@/lib/server/session";

/** Returns the signed-in user, refreshing the access token when needed. */
export async function GET(request: NextRequest) {
  const user = readUser(request);
  const auth = user ? await getAccessToken(request) : null;
  if (!user || !auth?.token) {
    const response = NextResponse.json({ user: null }, { status: 401 });
    clearSession(response);
    return response;
  }
  const response = NextResponse.json({ user });
  if (auth.refreshed) setSession(response, auth.refreshed);
  return response;
}
