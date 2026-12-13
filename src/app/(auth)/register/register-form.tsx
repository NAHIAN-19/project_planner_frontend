"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthForm, authLink } from "@/components/auth-form";
import { TextField } from "@/components/app/form-field";
import { authService, type RegisterInput } from "@/services/auth";

const EMPTY: RegisterInput = { username: "", email: "", password: "", password2: "", first_name: "", last_name: "" };

export function RegisterForm() {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const set = (key: keyof RegisterInput) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  async function submit() {
    if (form.password !== form.password2) {
      setError("The passwords don't match.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await authService.register(form);
      const params = new URLSearchParams({ email: res.email ?? form.email, purpose: "REGISTRATION" });
      router.push(`/verify?${params}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthForm
      title="Create an account"
      description="We'll email you a code to confirm your address."
      error={error}
      submitLabel="Create account"
      loading={loading}
      onSubmit={submit}
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className={authLink}>
            Sign in
          </Link>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <TextField label="First name" autoComplete="given-name" value={form.first_name} onChange={set("first_name")} />
        <TextField label="Last name" autoComplete="family-name" value={form.last_name} onChange={set("last_name")} />
      </div>
      <TextField label="Username" autoComplete="username" required value={form.username} onChange={set("username")} />
      <TextField label="Email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
      <TextField label="Password" type="password" autoComplete="new-password" required value={form.password} onChange={set("password")} />
      <TextField
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        required
        value={form.password2}
        onChange={set("password2")}
      />
    </AuthForm>
  );
}
