import { NextResponse, type NextRequest } from "next/server";
import { backendUnavailable, callBackend } from "@/lib/server/backend";
import { setSession } from "@/lib/server/session";
import type { SessionUser } from "@/lib/types";
import { success } from "@/lib/envelope";

interface LoginResponse extends SessionUser {
  access: string;
  refresh: string;
  session_id: string;
}

export async function POST(request: NextRequest) {
  const { username, password } = await request.json();
  try {
    const result = await callBackend<LoginResponse>("users/login/", { client: request, body: { username, password } });
    if (!result.ok) return NextResponse.json(result.data, { status: result.status });

    const { access, refresh, session_id: _sessionId, ...user } = result.data;
    const response = NextResponse.json(success({ user }));
    setSession(response, { access, refresh }, user);
    return response;
  } catch {
    return backendUnavailable();
  }
}
