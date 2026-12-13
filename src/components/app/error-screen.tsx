"use client";

import { AlertTriangleIcon, RotateCwIcon } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

interface ErrorScreenProps {
  error: Error & { digest?: string };
  reset: () => void;
  /** Full-screen for errors outside the app shell. */
  fullScreen?: boolean;
}

/** What a page shows when it throws while rendering. Keeps the shell, offers a retry. */
export function ErrorScreen({ error, reset, fullScreen }: ErrorScreenProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const offline = typeof navigator !== "undefined" && !navigator.onLine;
  return (
    <div className={fullScreen ? "grid min-h-svh place-items-center px-4" : "grid place-items-center px-4 py-16"}>
      <div role="alert" className="flex max-w-sm flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted">
          <AlertTriangleIcon className="size-5 text-muted-foreground" />
        </span>
        <div className="grid gap-1">
          <h1 className="text-lg font-semibold">{offline ? "You're offline" : "This page hit a problem"}</h1>
          <p className="text-sm text-muted-foreground">
            {offline
              ? "Reconnect and try again. Nothing you saved is lost."
              : "Try again. If it keeps happening, let us know from Support and include the code below."}
          </p>
          {error.digest && <p className="mt-1 font-mono text-xs text-muted-foreground">Code {error.digest}</p>}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={reset}>
            <RotateCwIcon /> Try again
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">Go to the dashboard</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
