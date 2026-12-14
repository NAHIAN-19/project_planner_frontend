"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, PlayIcon, ShieldCheckIcon } from "lucide-react";
import { LayoutGroup, motion } from "motion/react";
import Link from "next/link";
import { DURATION, EASE_OUT } from "@/components/app/motion";
import { PriorityIcon } from "@/components/app/priority";
import { ErrorState } from "@/components/app/states";
import { TASK_STATUSES } from "@/components/status-options";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useTaskStatus } from "@/hooks/use-task-status";
import { dueLabel, humanize, isLate } from "@/lib/format";
import { taskQueries } from "@/lib/queries";
import type { TaskListItem, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { TaskFilters } from "@/services/tasks";

/** One request fills the board; the API caps a page at 100. */
const BOARD_PAGE_SIZE = 100;

const DOT: Record<TaskStatus, string> = {
  not_started: "bg-muted-foreground/50",
  in_progress: "bg-info",
  overdue: "bg-destructive",
  completed: "bg-success",
};

// Overdue sits next to In progress, where the eye already is.
const COLUMNS: TaskStatus[] = ["not_started", "in_progress", "overdue", "completed"];

interface TaskBoardProps {
  filters: Pick<TaskFilters, "search" | "priority" | "mine" | "ordering">;
  /** Start and complete buttons on cards; only when every card is the user's own. */
  quickActions: boolean;
}

export function TaskBoard({ filters, quickActions }: TaskBoardProps) {
  const query = useQuery(taskQueries.list({ ...filters, page: 1, page_size: BOARD_PAGE_SIZE }));
  const setStatus = useTaskStatus();

  if (query.error) return <ErrorState error={query.error} />;

  const tasks = query.data?.results ?? [];
  const byStatus = Object.fromEntries(TASK_STATUSES.map((s) => [s, [] as TaskListItem[]])) as Record<TaskStatus, TaskListItem[]>;
  for (const task of tasks) byStatus[task.status]?.push(task);
  const truncated = (query.data?.count ?? 0) > tasks.length;

  return (
    <div className={cn("transition-opacity duration-150", query.isPlaceholderData && "opacity-60")}>
      {truncated && (
        <p className="mb-3 text-sm text-muted-foreground">
          Showing the first {tasks.length} of {query.data?.count} tasks. Narrow the search or filters to see the rest.
        </p>
      )}
      {/* Columns scroll sideways on phones, one column per swipe. */}
      <LayoutGroup>
        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-4 lg:overflow-visible">
          {COLUMNS.map((status) => (
            <section
              key={status}
              aria-label={humanize(status)}
              className="flex w-[85%] max-w-80 shrink-0 snap-start flex-col rounded-xl bg-muted/40 p-2 sm:w-72 lg:w-auto lg:max-w-none"
            >
              <header className="flex items-center gap-2 px-2 py-1.5">
                <span aria-hidden className={cn("size-1.5 rounded-full", DOT[status])} />
                <h2 className="text-sm font-medium">{humanize(status)}</h2>
                <span className="ml-auto text-xs tabular-nums text-muted-foreground">
                  {query.isLoading ? "–" : byStatus[status].length}
                </span>
              </header>
              <div className="mt-1 flex min-h-24 flex-col gap-2">
                {query.isLoading
                  ? Array.from({ length: 2 }, (_, i) => <Skeleton key={i} className="h-20 rounded-lg" />)
                  : byStatus[status].map((task) => (
                      <BoardCard
                        key={task.id}
                        task={task}
                        quickActions={quickActions}
                        pendingStatus={setStatus.isPending && setStatus.variables?.id === task.id ? setStatus.variables.status : null}
                        disabled={setStatus.isPending}
                        onStatus={(next) => setStatus.mutate({ id: task.id, status: next })}
                      />
                    ))}
                {!query.isLoading && byStatus[status].length === 0 && (
                  <p className="rounded-lg border border-dashed px-3 py-6 text-center text-xs text-muted-foreground">Nothing here</p>
                )}
              </div>
            </section>
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}

interface BoardCardProps {
  task: TaskListItem;
  quickActions: boolean;
  pendingStatus: "in_progress" | "completed" | null;
  disabled: boolean;
  onStatus: (status: "in_progress" | "completed") => void;
}

function BoardCard({ task, quickActions, pendingStatus, disabled, onStatus }: BoardCardProps) {
  const queryClient = useQueryClient();
  const done = task.status === "completed";
  const canStart = quickActions && task.status === "not_started";
  const canComplete = quickActions && !done && !task.need_approval;
  const prefetch = () => queryClient.prefetchQuery(taskQueries.detail(task.id));

  return (
    // layout + layoutId slide a card to its new column after a status change.
    <motion.article
      layout
      layoutId={`task-${task.id}`}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.base, ease: EASE_OUT, layout: { duration: DURATION.slow, ease: EASE_OUT } }}
      className="group relative rounded-lg border bg-card p-3 shadow-xs transition-[border-color,box-shadow] duration-150 hover:border-foreground/20 hover:shadow-sm has-[a:focus-visible]:ring-[3px] has-[a:focus-visible]:ring-ring/70"
    >
      <Link
        href={`/tasks/${task.id}`}
        onMouseEnter={prefetch}
        onFocus={prefetch}
        className="block outline-none after:absolute after:inset-0 after:rounded-lg"
      >
        <p className={cn("line-clamp-2 text-sm font-medium", done && "text-muted-foreground line-through")}>{task.name}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{task.project_name}</p>
      </Link>
      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
        <PriorityIcon value={task.priority} />
        <span className={cn("tabular-nums", isLate(task.due_date, done) && "text-destructive")}>{dueLabel(task.due_date, done)}</span>
        {task.need_approval && !done && (
          <Badge variant="outline" className="h-5 gap-1 px-1.5 font-normal text-muted-foreground" title="Needs approval">
            <ShieldCheckIcon className="size-3" />
          </Badge>
        )}
        {(canStart || canComplete) && (
          // Sits above the card's link overlay so the buttons stay clickable.
          <div className="relative z-10 ml-auto flex gap-1">
            {canStart && (
              <Button
                size="icon"
                variant="ghost"
                className="size-7"
                aria-label={`Start ${task.name}`}
                disabled={disabled}
                onClick={() => onStatus("in_progress")}
              >
                {pendingStatus === "in_progress" ? <Spinner /> : <PlayIcon />}
              </Button>
            )}
            {canComplete && (
              <Button
                size="icon"
                variant="ghost"
                className="size-7"
                aria-label={`Mark ${task.name} completed`}
                disabled={disabled}
                onClick={() => onStatus("completed")}
              >
                {pendingStatus === "completed" ? <Spinner /> : <CheckIcon />}
              </Button>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
}
