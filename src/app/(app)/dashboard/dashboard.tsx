"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertTriangleIcon, ArrowRightIcon, BellIcon, FolderKanbanIcon, TimerIcon } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/app/page-header";
import { StaggerItem, StaggerList } from "@/components/app/motion";
import { SectionCard } from "@/components/app/section-card";
import { ErrorState } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUnreadNotifications } from "@/hooks/use-unread-notifications";
import { dueLabel, isLate, timeAgo } from "@/lib/format";
import { projectQueries, taskQueries } from "@/lib/queries";
import { cn } from "@/lib/utils";

const PREVIEW = 5;

function Stat({ label, value, href, icon: Icon, tone }: { label: string; value?: number; href: string; icon: React.ElementType; tone?: "danger" }) {
  return (
    <StaggerItem as="div">
      <Link href={href} className="group block outline-none">
        <Card className="gap-0 p-4 transition-[border-color,box-shadow] duration-150 group-hover:border-foreground/20 group-hover:shadow-sm group-focus-visible:ring-[3px] group-focus-visible:ring-ring/50 sm:p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium sm:text-sm">{label}</span>
            <Icon className={cn("size-4", tone === "danger" && !!value && "text-destructive")} />
          </div>
          {value === undefined ? (
            <Skeleton className="mt-3 h-8 w-12" />
          ) : (
            <p className={cn("mt-2 text-2xl font-semibold tabular-nums sm:text-3xl", tone === "danger" && value > 0 && "text-destructive")}>{value}</p>
          )}
        </Card>
      </Link>
    </StaggerItem>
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

const rowClass =
  "flex items-center justify-between gap-3 rounded-md px-2 py-2 text-sm transition-colors duration-150 hover:bg-muted/60";

export function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const projects = useQuery(projectQueries.list({ page: 1, ordering: "due_date" }));
  const openTasks = useQuery(taskQueries.list({ page: 1, status: "in_progress", ordering: "due_date" }));
  const overdue = useQuery(taskQueries.list({ page: 1, status: "overdue", ordering: "due_date" }));
  // Shares one cached request with the header's notification bell.
  const notifications = useUnreadNotifications();

  return (
    <>
      <PageHeader title={`Hi${user ? `, ${user.username}` : ""}`} description="Here's where your work stands." />
      <StaggerList as="div" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Projects" value={projects.data?.count} href="/projects" icon={FolderKanbanIcon} />
        <Stat label="In progress" value={openTasks.data?.count} href="/tasks?status=in_progress" icon={TimerIcon} />
        <Stat label="Overdue" value={overdue.data?.count} href="/tasks?status=overdue" icon={AlertTriangleIcon} tone="danger" />
        <Stat label="Unread" value={notifications.data?.count} href="/notifications" icon={BellIcon} />
      </StaggerList>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <SectionCard title="Projects" description="Soonest due first" action={viewAll("/projects")}>
          {projects.isLoading ? (
            <RowsSkeleton />
          ) : projects.error ? (
            <ErrorState error={projects.error} />
          ) : !projects.data?.results.length ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              No projects yet.{" "}
              <Link href="/projects" className="font-medium text-foreground underline-offset-4 hover:underline">
                Create one
              </Link>
            </p>
          ) : (
            <ul className="-mx-2">
              {projects.data.results.slice(0, PREVIEW).map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/projects/${project.id}`}
                    className={rowClass}
                    onMouseEnter={() => queryClient.prefetchQuery(projectQueries.detail(project.id))}
                  >
                    <span className="min-w-0 truncate font-medium">{project.name}</span>
                    <StatusBadge value={project.status} className="shrink-0" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title="Tasks in progress" description="Assigned to you or in your projects" action={viewAll("/tasks?status=in_progress")}>
          {openTasks.isLoading ? (
            <RowsSkeleton />
          ) : openTasks.error ? (
            <ErrorState error={openTasks.error} />
          ) : !openTasks.data?.results.length ? (
            <p className="py-4 text-center text-sm text-muted-foreground">Nothing in progress.</p>
          ) : (
            <ul className="-mx-2">
              {openTasks.data.results.slice(0, PREVIEW).map((task) => (
                <li key={task.id}>
                  <Link
                    href={`/tasks/${task.id}`}
                    className={rowClass}
                    onMouseEnter={() => queryClient.prefetchQuery(taskQueries.detail(task.id))}
                  >
                    <span className="min-w-0 truncate font-medium">{task.name}</span>
                    <span className={cn("shrink-0 text-xs tabular-nums text-muted-foreground", isLate(task.due_date) && "text-destructive")}>
                      {dueLabel(task.due_date)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title="Unread notifications" action={viewAll("/notifications")} className="lg:col-span-2">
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
