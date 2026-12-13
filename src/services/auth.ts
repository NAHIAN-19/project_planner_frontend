import { api, authApi } from "@/lib/api";
import type { OtpPurpose, SessionUser } from "@/lib/types";

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
  password2: string;
  first_name?: string;
  last_name?: string;
}

export const authService = {
  session: () => authApi<{ user: SessionUser | null }>("session", { method: "GET" }),
  login: (username: string, password: string) =>
    authApi<{ user: SessionUser }>("login", { body: { username, password } }),
  logout: () => authApi<{ message: string }>("logout"),
  register: (input: RegisterInput) =>
    api<{ message: string; email: string }>("users/register", { method: "POST", body: input }),
  sendOtp: (email: string, purpose: OtpPurpose) =>
    api<{ message: string }>("users/otp/send", { method: "POST", body: { email, purpose } }),
  verifyOtp: (email: string, otp: string, purpose: OtpPurpose) =>
    authApi<{ user?: SessionUser; message?: string }>("verify-otp", { body: { email, otp, purpose } }),
  requestPasswordReset: (email: string) =>
    api<{ detail: string }>("users/password/reset", { method: "POST", body: { email } }),
  resetPassword: (newPassword: string) =>
    authApi<{ message: string }>("reset-password", { body: { new_password: newPassword } }),
  changePassword: (input: { old_password: string; new_password: string; confirm_password: string }) =>
    authApi<{ message: string }>("change-password", { body: input }),
  wsToken: () => authApi<{ token: string }>("ws-token", { method: "GET" }),
};
