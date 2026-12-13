"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthForm, authLink } from "@/components/auth-form";
import { useAuth } from "@/components/auth-provider";
import { TextField } from "@/components/app/form-field";
import { ApiError } from "@/lib/api";
import { authService } from "@/services/auth";

/** Only same-site paths are allowed as a post-login destination. */
function safeNext(next?: string) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

export function LoginForm({ next, passwordReset }: { next?: string; passwordReset?: boolean }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState(false);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError(null);
    setUnverified(false);
    try {
      const { user } = await authService.login(username, password);
      setUser(user);
      router.replace(safeNext(next));
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
      setUnverified(err instanceof ApiError && err.status === 403);
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthForm
      title="Sign in"
      description="Welcome back. Sign in to see your projects."
      notice={passwordReset ? "Your password was reset. Sign in with the new one." : null}
      error={error}
      submitLabel="Sign in"
      loading={loading}
      onSubmit={submit}
      footer={
        <>
          New here?{" "}
          <Link href="/register" className={authLink}>
            Create an account
          </Link>
        </>
      }
    >
      <TextField label="Username" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} />
      <TextField
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <div className="flex justify-between text-sm">
        <Link href="/forgot-password" className={authLink}>
          Forgot your password?
        </Link>
        {unverified && (
          <Link href="/verify?purpose=REGISTRATION" className={authLink}>
            Verify your email
          </Link>
        )}
      </div>
    </AuthForm>
  );
}
