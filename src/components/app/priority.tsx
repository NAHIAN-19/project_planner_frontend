import { humanize } from "@/lib/format";
import type { TaskPriority } from "@/lib/types";
import { cn } from "@/lib/utils";

const RANK: Record<TaskPriority, number> = { low: 1, medium: 2, high: 3, urgent: 4 };

/**
 * Four rising bars, filled up to the task's priority. Reads at a glance in a
 * dense list without adding another coloured pill next to the status badge.
 */
export function PriorityIcon({ value, className }: { value: TaskPriority; className?: string }) {
  const rank = RANK[value] ?? 2;
  return (
    <span
      role="img"
      aria-label={`${humanize(value)} priority`}
      title={`${humanize(value)} priority`}
      className={cn("inline-flex h-3 items-end gap-[2px]", className)}
    >
      {[1, 2, 3, 4].map((bar) => (
        <span
          key={bar}
          className={cn(
            "w-[3px] rounded-[1px] transition-colors duration-200",
            bar <= rank ? (value === "urgent" ? "bg-destructive" : "bg-foreground/70") : "bg-foreground/15",
          )}
          style={{ height: `${bar * 25}%` }}
        />
      ))}
    </span>
  );
}

export function PriorityLabel({ value, className }: { value: TaskPriority; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs text-muted-foreground", className)}>
      <PriorityIcon value={value} />
      {humanize(value)}
    </span>
  );
}
