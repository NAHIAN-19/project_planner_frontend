import { NextResponse, type NextRequest } from "next/server";
import { backendUnavailable, callBackend } from "@/lib/server/backend";
import { COOKIE } from "@/lib/server/session";

export async function POST(request: NextRequest) {
  const resetToken = request.cookies.get(COOKIE.reset)?.value;
  if (!resetToken) {
    return NextResponse.json(
      { detail: "Your reset session expired. Request a new code." },
      { status: 400 },
    );
  }
  const { new_password } = await request.json();
  try {
    const result = await callBackend<{ message: string }>("users/password/reset/confirm/", {
      body: { reset_token: resetToken, new_password },
    });
    if (!result.ok) return NextResponse.json(result.data, { status: result.status });

    // Tokens in the backend response are dropped: the user signs in again.
    const response = NextResponse.json({ message: result.data.message });
    response.cookies.delete(COOKIE.reset);
    return response;
  } catch {
    return backendUnavailable();
  }
}
