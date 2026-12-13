import { NextResponse, type NextRequest } from "next/server";
import { getAccessToken, setSession } from "@/lib/server/session";
import { failure, success } from "@/lib/envelope";

/**
 * Short-lived access token for the notifications WebSocket, which Django
 * Channels authenticates with a ?token= query parameter.
 */
export async function GET(request: NextRequest) {
  const auth = await getAccessToken(request);
  if (!auth.token) return NextResponse.json(failure("Not signed in."), { status: 401 });
  const response = NextResponse.json(success({ token: auth.token }), { headers: { "Cache-Control": "no-store" } });
  if (auth.refreshed) setSession(response, auth.refreshed);
  return response;
}
