"use client";

import { AlertCircleIcon, CheckCircle2Icon, LayersIcon, MailOpenIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { LoadingButton } from "@/components/app/loading-button";
import { FadeIn } from "@/components/app/motion";
import { useAuth } from "@/components/auth-provider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { projectsService } from "@/services/projects";

type Result = { ok: boolean; message: string };

export function AcceptInvitation({ token }: { token: string }) {
  const { user, loading } = useAuth();
  const [result, setResult] = useState<Result | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const next = `/invite/accept?token=${encodeURIComponent(token)}`;

  async function accept() {
    setSubmitting(true);
    try {
      const res = await projectsService.acceptInvitation(token);
      setResult({ ok: true, message: res.message });
    } catch (err) {
      setResult({ ok: false, message: err instanceof Error ? err.message : "Could not accept the invitation." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-muted/40 px-4 py-10">
      <FadeIn className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2 font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <LayersIcon className="size-4" />
          </span>
          Project Planner
        </div>
        <div className="space-y-5 rounded-xl border bg-card p-6 text-center shadow-xs sm:p-8">
          <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted">
            <MailOpenIcon className="size-5" />
          </span>
          <h1 className="text-lg font-semibold tracking-tight">You&apos;re invited to a project</h1>
          {!token ? (
            <Alert variant="destructive" className="text-left">
              <AlertCircleIcon />
              <AlertDescription>This link is missing its token. Open the link from your email again.</AlertDescription>
            </Alert>
          ) : loading ? (
            <Spinner className="mx-auto" />
          ) : !user ? (
            <>
              <p className="text-sm text-muted-foreground">Sign in or create an account with the invited email address, then accept.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Button asChild>
                  <Link href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/register">Create account</Link>
                </Button>
              </div>
            </>
          ) : result ? (
            <>
              <Alert variant={result.ok ? "default" : "destructive"} className="text-left">
                {result.ok ? <CheckCircle2Icon /> : <AlertCircleIcon />}
                <AlertDescription>{result.message}</AlertDescription>
              </Alert>
              <Button asChild variant="outline" className="w-full">
                <Link href="/projects">Go to your projects</Link>
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                Signed in as <span className="font-medium text-foreground">{user.email}</span>.
              </p>
              <LoadingButton onClick={accept} loading={submitting} className="w-full">
                Accept invitation
              </LoadingButton>
            </>
          )}
        </div>
      </FadeIn>
    </main>
  );
}
