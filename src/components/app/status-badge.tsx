import { Badge } from "@/components/ui/badge";
import { humanize } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Muted tints keep status readable without turning the page into a rainbow. */
const DOT: Record<string, string> = {
  not_started: "bg-muted-foreground/50",
  in_progress: "bg-info",
  completed: "bg-success",
  approved: "bg-success",
  on_hold: "bg-warning",
  pending: "bg-warning",
  overdue: "bg-destructive",
  rejected: "bg-destructive",
  succeeded: "bg-success",
  failed: "bg-destructive",
  open: "bg-info",
  answered: "bg-success",
  closed: "bg-muted-foreground/50",
  high: "bg-destructive",
  urgent: "bg-destructive",
  medium: "bg-warning",
  low: "bg-muted-foreground/50",
};

export function StatusBadge({ value, label, className }: { value: string; label?: string; className?: string }) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-normal text-muted-foreground", className)}>
      <span aria-hidden className={cn("size-1.5 rounded-full", DOT[value] ?? "bg-muted-foreground/50")} />
      {label ?? humanize(value)}
    </Badge>
  );
}
