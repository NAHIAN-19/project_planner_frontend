import { NextResponse, type NextRequest } from "next/server";
import { backendUnavailable, callBackend } from "@/lib/server/backend";
import { getAccessToken, setResetToken, setSession } from "@/lib/server/session";
import type { OtpPurpose, SessionUser } from "@/lib/types";
import { success } from "@/lib/envelope";

type VerifyResponse =
  | (SessionUser & { access: string; refresh: string; session_id: string }) // REGISTRATION
  | { message: string; reset_token: string } // PASSWORD_RESET
  | null; // EMAIL_CHANGE

/**
 * Verifies an OTP. Registration signs the user in; a password reset keeps the
 * reset token in an httpOnly cookie for /api/auth/reset-password.
 */
export async function POST(request: NextRequest) {
  const body = (await request.json()) as { email: string; otp: string; purpose: OtpPurpose };
  try {
    const { token } = await getAccessToken(request);
    const result = await callBackend<VerifyResponse>("users/otp/verify/", { client: request, body, token });
    if (!result.ok) return NextResponse.json(result.data, { status: result.status });

    const data = result.data;
    if (data && "access" in data) {
      const { access, refresh, session_id: _sessionId, ...user } = data;
      const response = NextResponse.json(success({ user }));
      setSession(response, { access, refresh }, user);
      return response;
    }
    if (data && "reset_token" in data) {
      const response = NextResponse.json(success({ message: data.message }, data.message));
      setResetToken(response, data.reset_token);
      return response;
    }
    return NextResponse.json(success({ message: "Verified." }, "Verified."));
  } catch {
    return backendUnavailable();
  }
}
