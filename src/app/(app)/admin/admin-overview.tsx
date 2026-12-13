"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "motion/react";
import { DURATION, EASE_OUT, FadeIn, StaggerItem, StaggerList } from "@/components/app/motion";
import { SectionCard } from "@/components/app/section-card";
import { ErrorState } from "@/components/app/states";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney, humanize } from "@/lib/format";
import type { CountByKey } from "@/lib/types";
import { cn } from "@/lib/utils";
import { adminService } from "@/services/admin";

function Breakdown({ rows, labelKey }: { rows: CountByKey[]; labelKey: string }) {
  const total = rows.reduce((sum, row) => sum + row.count, 0) || 1;
  if (!rows.length) return <p className="text-sm text-muted-foreground">No data yet.</p>;
  return (
    <ul className="space-y-3">
      {rows.map((row) => {
        const label = String(row[labelKey] ?? "Unknown");
        return (
          <li key={label} className="text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>{humanize(label)}</span>
              <span className="font-medium tabular-nums text-foreground">{row.count}</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
              <motion.div
                className="h-full origin-left rounded-full bg-primary"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: row.count / total }}
                transition={{ duration: DURATION.slow * 2, ease: EASE_OUT }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Metric({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <StaggerItem as="div">
      <Card className="gap-0 p-4 sm:p-5">
        <p className="text-xs font-medium text-muted-foreground sm:text-sm">{label}</p>
        <p className="mt-2 text-xl font-semibold tabular-nums sm:text-2xl">{value}</p>
      </Card>
    </StaggerItem>
  );
}

const HEALTHY = new Set(["healthy", "running", "working", "ok", "connected"]);

function healthText(value: unknown): string {
  if (value && typeof value === "object" && "status" in value) return String((value as { status: unknown }).status);
  return String(value);
}

export function AdminOverview() {
  const analytics = useQuery({ queryKey: ["admin", "analytics"], queryFn: adminService.analytics, staleTime: 5 * 60_000 });
  const health = useQuery({ queryKey: ["admin", "health"], queryFn: adminService.health, staleTime: 60_000 });

  if (analytics.isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }
  if (analytics.error || !analytics.data) return <ErrorState error={analytics.error} />;
  const { userActivity, projects, tasks, subscriptions } = analytics.data;

  return (
    <div className="space-y-6">
      <StaggerList as="div" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Metric label="Active users, 30 days" value={userActivity.active_users_last_30_days} />
        <Metric label="New users, 30 days" value={userActivity.new_users_last_30_days} />
        <Metric label="Active subscriptions" value={`${subscriptions.active_subscriptions} / ${subscriptions.total_subscriptions}`} />
        <Metric label="Active plan revenue" value={formatMoney(subscriptions.total_revenue)} />
      </StaggerList>
      <FadeIn delay={0.05} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <SectionCard title="Projects" description={`${projects.total_projects} in total`}>
          <Breakdown rows={projects.projects_by_status} labelKey="status" />
        </SectionCard>
        <SectionCard title="Tasks" description={`${tasks.total_tasks} in total`}>
          <Breakdown rows={tasks.tasks_by_status} labelKey="status" />
        </SectionCard>
        <SectionCard title="Subscriptions by plan">
          <Breakdown rows={subscriptions.subscriptions_by_plan} labelKey="plan__name" />
        </SectionCard>
      </FadeIn>
      <SectionCard title="System health">
        {health.isLoading ? (
          <Skeleton className="h-24" />
        ) : health.error ? (
          <ErrorState error={health.error} />
        ) : (
          <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(health.data ?? {}).map(([component, value]) => {
              const text = healthText(value);
              const ok = HEALTHY.has(text.toLowerCase());
              return (
                <div key={component} className="flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm">
                  <dt className="text-muted-foreground">{humanize(component)}</dt>
                  <dd className={cn("flex items-center gap-1.5 truncate font-medium", ok ? "text-success" : "text-destructive")}>
                    <span aria-hidden className={cn("size-1.5 rounded-full", ok ? "bg-success" : "bg-destructive")} />
                    {text}
                  </dd>
                </div>
              );
            })}
          </dl>
        )}
      </SectionCard>
    </div>
  );
}
