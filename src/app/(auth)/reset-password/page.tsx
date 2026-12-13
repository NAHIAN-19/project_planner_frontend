"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthForm, authLink } from "@/components/auth-form";
import { TextField } from "@/components/app/form-field";
import { authService } from "@/services/auth";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (password !== confirm) {
      setError("The passwords don't match.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await authService.resetPassword(password);
      router.replace("/login?reset=1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset the password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthForm
      title="Choose a new password"
      error={error}
      submitLabel="Save password"
      loading={loading}
      onSubmit={submit}
      footer={
        <Link href="/forgot-password" className={authLink}>
          Need a new code?
        </Link>
      }
    >
      <TextField label="New password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
      <TextField label="Confirm password" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
    </AuthForm>
  );
}
