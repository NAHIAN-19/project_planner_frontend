"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { StaggerItem, StaggerList } from "./motion";

/** A bordered list of rows; rows stagger in on mount. */
export function EntityList({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <Card className={cn("gap-0 overflow-hidden py-0", className)}>
      <StaggerList className="divide-y">{children}</StaggerList>
    </Card>
  );
}

interface EntityRowProps {
  href: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  /** Right side on wide screens; drops below the title on narrow ones. */
  meta?: React.ReactNode;
  onPrefetch?: () => void;
}

export function EntityRow({ href, title, subtitle, meta, onPrefetch }: EntityRowProps) {
  return (
    <StaggerItem>
      <Link
        href={href}
        onMouseEnter={onPrefetch}
        onFocus={onPrefetch}
        className="group flex flex-col gap-2 px-4 py-3.5 outline-none transition-colors duration-150 hover:bg-muted/50 focus-visible:bg-muted/60 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-5"
      >
        <div className="min-w-0 space-y-0.5">
          <p className="truncate text-sm font-medium">{title}</p>
          {subtitle && <p className="line-clamp-1 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        {meta && <div className="flex shrink-0 items-center gap-3 text-sm text-muted-foreground">{meta}</div>}
      </Link>
    </StaggerItem>
  );
}

/** Search and filters above a list; stacks on phones. */
export function ListToolbar({ children }: { children: React.ReactNode }) {
  return <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">{children}</div>;
}
