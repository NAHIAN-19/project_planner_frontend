"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { TextField } from "@/components/app/form-field";
import { LoadingButton } from "@/components/app/loading-button";
import { AuthForm, authLink } from "@/components/auth-form";
import { useAuth } from "@/components/auth-provider";
import { Field, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import type { OtpPurpose } from "@/lib/types";
import { authService } from "@/services/auth";

/** pyotp's TOTP codes are six digits. */
const CODE_LENGTH = 6;
const RESEND_COOLDOWN = 30;

const COPY: Record<OtpPurpose, { title: string; description: string }> = {
  REGISTRATION: { title: "Confirm your email", description: "Enter the code we emailed you to finish signing up." },
  PASSWORD_RESET: { title: "Enter your reset code", description: "Enter the code we emailed you to choose a new password." },
  EMAIL_CHANGE: { title: "Confirm your new email", description: "Enter the code we sent to your new address." },
};

export function VerifyForm({ initialEmail, purpose }: { initialEmail: string; purpose: OtpPurpose }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function submit(code = otp) {
    if (code.length !== CODE_LENGTH || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await authService.verifyOtp(email, code, purpose);
      if (purpose === "REGISTRATION" && res.user) {
        setUser(res.user);
        router.replace("/dashboard");
        router.refresh();
      } else if (purpose === "PASSWORD_RESET") {
        router.replace("/reset-password");
      } else {
        router.replace("/settings?email=changed");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "That code didn't work.");
      setOtp("");
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    if (!email) {
      setError("Enter your email first.");
      return;
    }
    setResending(true);
    setError(null);
    try {
      const res = await authService.sendOtp(email, purpose);
      setNotice(res.message ?? "We sent you a new code.");
      setCooldown(RESEND_COOLDOWN);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send a new code.");
    } finally {
      setResending(false);
    }
  }

  return (
    <AuthForm
      title={COPY[purpose].title}
      description={COPY[purpose].description}
      error={error}
      notice={notice}
      submitLabel="Verify"
      loading={loading}
      onSubmit={() => submit()}
      footer={
        <Link href="/login" className={authLink}>
          Back to sign in
        </Link>
      }
    >
      {!initialEmail && (
        <TextField label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      )}
      <Field className="items-center">
        <FieldLabel htmlFor="otp" className="sr-only">
          Code
        </FieldLabel>
        <InputOTP
          id="otp"
          maxLength={CODE_LENGTH}
          pattern={REGEXP_ONLY_DIGITS}
          value={otp}
          onChange={setOtp}
          onComplete={(code) => submit(code)}
          autoFocus
          containerClassName="justify-center"
        >
          <InputOTPGroup>
            {Array.from({ length: CODE_LENGTH }, (_, i) => (
              <InputOTPSlot key={i} index={i} className="size-10 text-base sm:size-11" />
            ))}
          </InputOTPGroup>
        </InputOTP>
        {initialEmail && <p className="text-center text-xs text-muted-foreground">Sent to {email}</p>}
      </Field>
      <LoadingButton type="button" variant="ghost" size="sm" loading={resending} disabled={cooldown > 0} onClick={resend} className="mx-auto">
        {cooldown > 0 ? `Send a new code in ${cooldown}s` : "Send a new code"}
      </LoadingButton>
    </AuthForm>
  );
}
