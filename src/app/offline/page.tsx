import { WifiOffIcon } from "lucide-react";
import type { Metadata } from "next";
import { RetryButton } from "./retry-button";

export const metadata: Metadata = { title: "Offline" };

/** Shown by the service worker when a page can't load because the network is down. */
export default function OfflinePage() {
  return (
    <main className="grid min-h-svh place-items-center px-4">
      <div className="flex max-w-sm flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted">
          <WifiOffIcon className="size-5 text-muted-foreground" />
        </span>
        <div className="grid gap-1">
          <h1 className="text-lg font-semibold">You&apos;re offline</h1>
          <p className="text-sm text-muted-foreground">
            Project Planner needs a connection to load your projects. It will pick up where you left off once
            you&apos;re back online.
          </p>
        </div>
        <RetryButton />
      </div>
    </main>
  );
}
