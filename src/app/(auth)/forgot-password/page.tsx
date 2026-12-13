"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthForm, authLink } from "@/components/auth-form";
import { TextField } from "@/components/app/form-field";
import { authService } from "@/services/auth";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      await authService.requestPasswordReset(email);
      router.push(`/verify?${new URLSearchParams({ email, purpose: "PASSWORD_RESET" })}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the code.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthForm
      title="Reset your password"
      description="Enter your email and we'll send you a code."
      error={error}
      submitLabel="Send code"
      loading={loading}
      onSubmit={submit}
      footer={
        <Link href="/login" className={authLink}>
          Back to sign in
        </Link>
      }
    >
      <TextField label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
    </AuthForm>
  );
}
