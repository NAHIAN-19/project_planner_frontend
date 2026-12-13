import { NextResponse, type NextRequest } from "next/server";
import { backendUnavailable, callBackend } from "@/lib/server/backend";
import { getAccessToken, setSession } from "@/lib/server/session";
import { failure } from "@/lib/envelope";

interface ChangePasswordResponse {
  message: string;
  access?: string;
  refresh?: string;
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  try {
    const { token } = await getAccessToken(request);
    if (!token) return NextResponse.json(failure("Please sign in again."), { status: 401 });

    const result = await callBackend<ChangePasswordResponse>("users/password/change/", { client: request, body, token });
    if (!result.ok) return NextResponse.json(result.data, { status: result.status });

    const { access, refresh, message } = result.data;
    const response = NextResponse.json({ message });
    if (access) setSession(response, { access, refresh });
    return response;
  } catch {
    return backendUnavailable();
  }
}
