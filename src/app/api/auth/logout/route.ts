import { NextResponse, type NextRequest } from "next/server";
import { callBackend } from "@/lib/server/backend";
import { clearSession, COOKIE, getAccessToken } from "@/lib/server/session";
import { success } from "@/lib/envelope";

export async function POST(request: NextRequest) {
  const refresh = request.cookies.get(COOKIE.refresh)?.value;
  try {
    const { token } = await getAccessToken(request);
    if (token && refresh) {
      // Blacklist the refresh token; sign out locally even if this fails.
      await callBackend("users/logout/", { client: request, body: { refresh }, token });
    }
  } catch {
    // Backend unreachable: still clear the local session.
  }
  const response = NextResponse.json(success({ message: "Signed out." }, "Signed out."));
  clearSession(response);
  return response;
}
