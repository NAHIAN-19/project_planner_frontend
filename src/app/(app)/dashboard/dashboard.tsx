"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangleIcon, ArrowRightIcon, BellIcon, CalendarClockIcon, ShieldCheckIcon } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { DURATION, EASE_OUT, StaggerItem, StaggerList } from "@/components/app/motion";
import { PageHeader } from "@/components/app/page-header";
import { PriorityIcon } from "@/components/app/priority";
import { SectionCard } from "@/components/app/section-card";
import { ErrorState } from "@/components/app/states";
import { useAuth } from "@/components/auth-provider";
import { PROJECT_STATUSES, TASK_STATUSES } from "@/components/status-options";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUnreadNotifications } from "@/hooks/use-unread-notifications";
import { dueLabel, humanize, isLate, timeAgo } from "@/lib/format";
import { dashboardQueries, taskQueries } from "@/lib/queries";
import { cn } from "@/lib/utils";

const PREVIEW = 5;

const BAR: Record<string, string> = {
  not_started: "bg-muted-foreground/40",
  in_progress: "bg-info",
  on_hold: "bg-warning",
  overdue: "bg-destructive",
  completed: "bg-success",
};

interface StatProps {
  label: string;
  value?: number;
  href?: string;
  icon: React.ElementType;
  tone?: "danger";
}

function Stat({ label, value, href, icon: Icon, tone }: StatProps) {
  const body = (
    <Card
      className={cn(
        "gap-0 p-4 sm:p-5",
        href &&
          "transition-[border-color,box-shadow] duration-150 group-hover:border-foreground/20 group-hover:shadow-sm group-focus-visible:ring-[3px] group-focus-visible:ring-ring/50",
      )}
    >
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="text-xs font-medium sm:text-sm">{label}</span>
        <Icon className={cn("size-4", tone === "danger" && !!value && "text-destructive")} />
      </div>
      {value === undefined ? (
        <Skeleton className="mt-3 h-8 w-12" />
      ) : (
        <p className={cn("mt-2 text-2xl font-semibold tabular-nums sm:text-3xl", tone === "danger" && value > 0 && "text-destructive")}>
          {value}
        </p>
      )}
    </Card>
  );
  return (
    <StaggerItem as="div">
      {href ? (
        <Link href={href} className="group block outline-none">
          {body}
        </Link>
      ) : (
        body
      )}
    </StaggerItem>
  );
}

/** One thin stacked bar with a legend underneath; segments grow in on load. */
function Breakdown({ counts, order, total }: { counts: Record<string, number | undefined>; order: readonly string[]; total: number }) {
  if (!total) return <p className="text-sm text-muted-foreground">Nothing yet.</p>;
  const rows = order.map((key) => ({ key, n: counts[key] ?? 0 })).filter((row) => row.n > 0);
  return (
    <div className="space-y-3">
      <div className="flex h-2 overflow-hidden rounded-full bg-muted">
        {rows.map((row, i) => (
          <motion.span
            key={row.key}
            className={cn("h-full", BAR[row.key])}
            initial={{ width: 0 }}
            animate={{ width: `${(row.n / total) * 100}%` }}
            transition={{ duration: DURATION.slow, ease: EASE_OUT, delay: 0.05 + i * 0.04 }}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        {rows.map((row) => (
          <li key={row.key} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={cn("size-1.5 rounded-full", BAR[row.key])} />
            {humanize(row.key)} <span className="font-medium tabular-nums text-foreground">{row.n}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function RowsSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-9" />
      ))}
    </div>
  );
}

const viewAll = (href: string) => (
  <Button variant="ghost" size="sm" asChild className="text-muted-foreground">
    <Link href={href}>
      View all <ArrowRightIcon />
    </Link>
  </Button>
);

const rowClass = "flex items-center gap-3 rounded-md px-2 py-2 text-sm transition-colors duration-150 hover:bg-muted/60";

export function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  // Every count comes from one request; the notification list is shared with the header bell.
  const summary = useQuery(dashboardQueries.summary());
  const notifications = useUnreadNotifications();
  const data = summary.data;

  return (
    <>
      <PageHeader title={`Hi${user ? `, ${user.username}` : ""}`} description="Here's where your work stands." />
      {summary.error && (
        <div className="mb-6">
          <ErrorState error={summary.error} />
        </div>
      )}
      <StaggerList as="div" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Due this week" value={data?.tasks.due_this_week} href="/tasks?mine=true" icon={CalendarClockIcon} />
        <Stat label="Overdue" value={data?.tasks.overdue} href="/tasks?status=overdue&mine=true" icon={AlertTriangleIcon} tone="danger" />
        <Stat label="To review" value={data?.reviews_pending} icon={ShieldCheckIcon} />
        <Stat label="Unread" value={data?.unread_notifications} href="/notifications" icon={BellIcon} />
      </StaggerList>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <SectionCard
          title="Up next"
          description="Your open tasks, soonest due first"
          action={viewAll("/tasks?view=board&mine=true")}
          className="lg:col-span-3"
        >
          {summary.isLoading ? (
            <RowsSkeleton />
          ) : !data?.upcoming.length ? (
            <p className="py-4 text-center text-sm text-muted-foreground">No deadlines coming up.</p>
          ) : (
            <ul className="-mx-2">
              {data.upcoming.slice(0, PREVIEW).map((task) => (
                <li key={task.id}>
                  <Link
                    href={`/tasks/${task.id}`}
                    className={rowClass}
                    onMouseEnter={() => queryClient.prefetchQuery(taskQueries.detail(task.id))}
                  >
                    <PriorityIcon value={task.priority} className="shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{task.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{task.project_name}</span>
                    </span>
                    <span className={cn("shrink-0 text-xs tabular-nums text-muted-foreground", isLate(task.due_date) && "text-destructive")}>
                      {dueLabel(task.due_date)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title="Overview" className="lg:col-span-2">
          {summary.isLoading || !data ? (
            <RowsSkeleton />
          ) : (
            <div className="space-y-6">
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium">Your tasks</span>
                  <span className="tabular-nums text-muted-foreground">{data.tasks.total}</span>
                </div>
                <Breakdown counts={data.tasks.by_status} order={TASK_STATUSES} total={data.tasks.total} />
              </div>
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between text-sm">
                  <Link href="/projects" className="font-medium underline-offset-4 hover:underline">
                    Projects
                  </Link>
                  <span className="tabular-nums text-muted-foreground">{data.projects.total}</span>
                </div>
                <Breakdown counts={data.projects.by_status} order={PROJECT_STATUSES} total={data.projects.total} />
              </div>
            </div>
          )}
        </SectionCard>

        <SectionCard title="Unread notifications" action={viewAll("/notifications")} className="lg:col-span-5">
          {notifications.isLoading ? (
            <RowsSkeleton />
          ) : notifications.error ? (
            <ErrorState error={notifications.error} />
          ) : !notifications.data?.results.length ? (
            <p className="py-4 text-center text-sm text-muted-foreground">You&apos;re all caught up.</p>
          ) : (
            <ul className="divide-y">
              {notifications.data.results.slice(0, PREVIEW).map((n) => (
                <li key={n.id} className="flex flex-col gap-0.5 py-2.5 text-sm first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <span>{n.message}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(n.created_at)}</span>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </>
  );
}
