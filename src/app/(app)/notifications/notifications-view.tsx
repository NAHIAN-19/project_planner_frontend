"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCheckIcon, CheckIcon } from "lucide-react";
import { useState } from "react";
import { DataPagination } from "@/components/app/data-pagination";
import { LoadingButton } from "@/components/app/loading-button";
import { StaggerItem, StaggerList } from "@/components/app/motion";
import { PageHeader } from "@/components/app/page-header";
import { SectionCard } from "@/components/app/section-card";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAction } from "@/hooks/use-action";
import { useMarkRead } from "@/hooks/use-unread-notifications";
import { formatDateTime, humanize, timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { notificationsService } from "@/services/notifications";

type Filter = "all" | "unread" | "read";
const IS_READ: Record<Filter, boolean | undefined> = { all: undefined, unread: false, read: true };
const PREFERENCES_KEY = ["notifications", "preferences"];

function Preferences() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: PREFERENCES_KEY, queryFn: notificationsService.preferences, staleTime: 5 * 60_000 });
  const save = useAction(notificationsService.updatePreferences, {
    success: "Preferences saved.",
    onSuccess: (data) => queryClient.setQueryData(PREFERENCES_KEY, data),
  });

  return (
    <SectionCard title="Preferences" description="Choose what you hear about.">
      {query.isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-6" />
          ))}
        </div>
      ) : query.error ? (
        <ErrorState error={query.error} />
      ) : (
        <div className="space-y-4">
          {Object.entries(query.data?.preferences ?? {}).map(([type, enabled]) => (
            <Field key={type} orientation="horizontal" className="justify-between">
              <FieldLabel htmlFor={`pref-${type}`} className="font-normal">
                {humanize(type)}
              </FieldLabel>
              <Switch
                id={`pref-${type}`}
                checked={save.isPending && save.variables ? !!save.variables[type] : enabled}
                disabled={save.isPending}
                onCheckedChange={(checked) => save.mutate({ ...query.data!.preferences, [type]: checked })}
              />
            </Field>
          ))}
        </div>
      )}
    </SectionCard>
  );
}

export function NotificationsView() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState<Filter>("all");
  const optionsFor = (p: number) => {
    const params = { page: p, is_read: IS_READ[filter] };
    return { queryKey: ["notifications", params], queryFn: () => notificationsService.list(params) };
  };
  const query = useQuery({ ...optionsFor(page), placeholderData: (prev) => prev });

  const markRead = useMarkRead();

  return (
    <>
      <PageHeader
        title="Notifications"
        actions={
          <LoadingButton variant="outline" loading={markRead.isPending && !markRead.variables?.length} onClick={() => markRead.mutate([])}>
            <CheckCheckIcon /> Mark all read
          </LoadingButton>
        }
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <Tabs
            value={filter}
            onValueChange={(v) => {
              setFilter(v as Filter);
              setPage(1);
            }}
            className="mb-4"
          >
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="unread">Unread</TabsTrigger>
              <TabsTrigger value="read">Read</TabsTrigger>
            </TabsList>
          </Tabs>
          {query.isLoading ? (
            <ListSkeleton />
          ) : query.error ? (
            <ErrorState error={query.error} />
          ) : !query.data?.results.length ? (
            <EmptyState
              illustration="inbox"
              title={filter === "unread" ? "You're all caught up" : "No notifications"}
              description={filter === "unread" ? "New activity on your projects and tasks shows up here." : "You'll hear about assignments, mentions and invitations here."}
              action={
                filter === "unread" && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setFilter("all");
                      setPage(1);
                    }}
                  >
                    See all notifications
                  </Button>
                )
              }
            />
          ) : (
            <div className={cn("transition-opacity duration-150", query.isPlaceholderData && "opacity-60")}>
              <Card className="gap-0 overflow-hidden py-0">
                <StaggerList className="divide-y">
                  {query.data.results.map((n) => (
                    <StaggerItem key={n.id} className="group relative flex items-start gap-3 px-4 py-3.5 sm:px-5">
                      <span
                        aria-hidden
                        className={cn("mt-1.5 size-2 shrink-0 rounded-full transition-colors", n.is_read ? "bg-transparent" : "bg-info")}
                      />
                      <div className="min-w-0 flex-1">
                        <p className={cn("text-sm", n.is_read ? "text-muted-foreground" : "font-medium")}>{n.message}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                          <time dateTime={n.created_at} title={formatDateTime(n.created_at)}>
                            {timeAgo(n.created_at)}
                          </time>
                          <span aria-hidden>·</span>
                          <span>{humanize(n.notification_type)}</span>
                          {n.priority !== "low" && <StatusBadge value={n.priority} />}
                        </div>
                      </div>
                      {!n.is_read && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              aria-label="Mark as read"
                              disabled={markRead.isPending}
                              onClick={() => markRead.mutate([n.id])}
                              className="shrink-0 text-muted-foreground"
                            >
                              <CheckIcon />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Mark as read</TooltipContent>
                        </Tooltip>
                      )}
                    </StaggerItem>
                  ))}
                </StaggerList>
              </Card>
              <DataPagination
                page={page}
                count={query.data.count}
                onPageChange={setPage}
                onPrefetch={(p) => queryClient.prefetchQuery(optionsFor(p))}
              />
            </div>
          )}
        </div>
        <Preferences />
      </div>
    </>
  );
}
