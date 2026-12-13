import { formatDistanceToNowStrict } from "date-fns";
import type { Presence } from "@/lib/types";
import { cn } from "@/lib/utils";

/** "Online now", "Active 12 minutes ago", or null when the person hides it or was never seen. */
export function presenceLabel(presence: Presence | null | undefined): string | null {
  if (!presence || presence.online === null) return null;
  if (presence.online) return "Online now";
  if (!presence.last_seen) return null;
  return `Active ${formatDistanceToNowStrict(new Date(presence.last_seen))} ago`;
}

/** A small dot for the corner of an avatar. Shown only for people online now. */
export function PresenceDot({ presence, className }: { presence: Presence | null | undefined; className?: string }) {
  if (!presence?.online) return null;
  return (
    <span
      role="img"
      aria-label="Online now"
      className={cn(
        "absolute right-0 bottom-0 block size-2.5 rounded-full bg-success ring-2 ring-card",
        className,
      )}
    >
      <span className="absolute inset-0 rounded-full bg-success opacity-60 motion-safe:animate-ping [animation-duration:2.4s] [animation-iteration-count:3]" />
    </span>
  );
}
