"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { CalendarDaysIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { DURATION, EASE_OUT } from "@/components/app/motion";
import { PriorityIcon } from "@/components/app/priority";
import { ErrorState } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { taskQueries } from "@/lib/queries";
import type { TaskListItem, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { TaskFilters } from "@/services/tasks";

const WEEK = { weekStartsOn: 1 } as const;
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
/** Chips shown in a day cell before it collapses into "+N more". */
const VISIBLE_CHIPS = 2;

const DOT: Record<TaskStatus, string> = {
  not_started: "bg-muted-foreground/50",
  in_progress: "bg-info",
  overdue: "bg-destructive",
  completed: "bg-success",
};

/** The six-week grid around a month, and the filters that load exactly that range. */
function monthRange(month: Date) {
  const start = startOfWeek(startOfMonth(month), WEEK);
  const end = endOfWeek(endOfMonth(month), WEEK);
  return { start, end, days: eachDayOfInterval({ start, end }) };
}

function rangeFilters(month: Date, filters: CalendarFilters): TaskFilters {
  const { start, end } = monthRange(month);
  return {
    ...filters,
    page: 1,
    page_size: 100,
    ordering: "due_date",
    due_date__gte: start.toISOString(),
    due_date__lte: new Date(end.getTime() + 86_399_999).toISOString(),
  };
}

type CalendarFilters = Pick<TaskFilters, "search" | "priority" | "mine" | "status">;

export function TaskCalendar({ filters }: { filters: CalendarFilters }) {
  const queryClient = useQueryClient();
  const [month, setMonth] = useState(() => startOfMonth(new Date()));
  const [selected, setSelected] = useState<Date>(() => new Date());
  // +1 slides the new month in from the right, -1 from the left.
  const [direction, setDirection] = useState(0);

  const query = useQuery(taskQueries.list(rangeFilters(month, filters)));
  const { days } = useMemo(() => monthRange(month), [month]);

  const byDay = useMemo(() => {
    const map = new Map<string, TaskListItem[]>();
    for (const task of query.data?.results ?? []) {
      if (!task.due_date) continue;
      const key = format(new Date(task.due_date), "yyyy-MM-dd");
      map.set(key, [...(map.get(key) ?? []), task]);
    }
    return map;
  }, [query.data]);

  const go = (step: number) => {
    setDirection(step);
    const next = addMonths(month, step);
    setMonth(next);
    setSelected(isSameMonth(new Date(), next) ? new Date() : next);
  };
  const goToday = () => {
    const today = new Date();
    setDirection(today > month ? 1 : -1);
    setMonth(startOfMonth(today));
    setSelected(today);
  };
  const prefetch = (step: number) =>
    queryClient.prefetchQuery(taskQueries.list(rangeFilters(addMonths(month, step), filters)));

  const selectedTasks = byDay.get(format(selected, "yyyy-MM-dd")) ?? [];
  const truncated = (query.data?.count ?? 0) > (query.data?.results.length ?? 0);

  if (query.error) return <ErrorState error={query.error} />;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <section className="overflow-hidden rounded-xl border bg-card" aria-label="Task calendar">
        <header className="flex items-center justify-between gap-2 border-b px-3 py-2.5 sm:px-4">
          <h2 className="text-sm font-medium tabular-nums">{format(month, "MMMM yyyy")}</h2>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={goToday} disabled={isSameMonth(month, new Date())}>
              Today
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Previous month" onClick={() => go(-1)} onPointerEnter={() => prefetch(-1)}>
              <ChevronLeftIcon />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="Next month" onClick={() => go(1)} onPointerEnter={() => prefetch(1)}>
              <ChevronRightIcon />
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-7 border-b text-center text-[11px] font-medium text-muted-foreground">
          {WEEKDAYS.map((d) => (
            <div key={d} className="py-2">
              <span className="sm:hidden">{d[0]}</span>
              <span className="hidden sm:inline">{d}</span>
            </div>
          ))}
        </div>

        <div className="relative overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false} custom={direction}>
            <motion.div
              key={month.toISOString()}
              custom={direction}
              initial={{ opacity: 0, x: direction * 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -24 }}
              transition={{ duration: DURATION.base, ease: EASE_OUT }}
              className={cn(
                "grid grid-cols-7 transition-opacity duration-150",
                query.isPlaceholderData && "opacity-60",
              )}
            >
              {days.map((day) => {
                const tasks = byDay.get(format(day, "yyyy-MM-dd")) ?? [];
                const inMonth = isSameMonth(day, month);
                const isSelected = isSameDay(day, selected);
                return (
                  <button
                    key={day.toISOString()}
                    type="button"
                    onClick={() => setSelected(day)}
                    aria-pressed={isSelected}
                    aria-label={`${format(day, "EEEE d MMMM")}, ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`}
                    className={cn(
                      "group relative flex min-h-14 flex-col items-stretch gap-1 border-b border-r p-1 text-left outline-none transition-colors duration-150 sm:min-h-24 sm:p-1.5",
                      "[&:nth-child(7n)]:border-r-0 hover:bg-muted/50 focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring/50",
                      !inMonth && "bg-muted/25 text-muted-foreground/60",
                      isSelected && "bg-accent/60 hover:bg-accent/60",
                    )}
                  >
                    <span
                      className={cn(
                        "grid size-6 place-items-center self-center rounded-full text-xs tabular-nums transition-colors duration-150 sm:self-start",
                        isToday(day) && "bg-primary font-medium text-primary-foreground",
                      )}
                    >
                      {format(day, "d")}
                    </span>
                    {query.isLoading ? (
                      inMonth && day.getDate() % 4 === 0 && <Skeleton className="hidden h-4 w-full sm:block" />
                    ) : (
                      <>
                        {/* Phones get one dot per task; wider screens get named chips. */}
                        <span className="flex flex-wrap justify-center gap-0.5 sm:hidden">
                          {tasks.slice(0, 4).map((t) => (
                            <span key={t.id} className={cn("size-1.5 rounded-full", DOT[t.status])} />
                          ))}
                        </span>
                        <span className="hidden flex-col gap-0.5 sm:flex">
                          {tasks.slice(0, VISIBLE_CHIPS).map((t) => (
                            <span
                              key={t.id}
                              className={cn(
                                "flex items-center gap-1.5 truncate rounded-md bg-background/80 px-1.5 py-0.5 text-[11px] ring-1 ring-border",
                                t.status === "completed" && "text-muted-foreground line-through",
                              )}
                            >
                              <span className={cn("size-1.5 shrink-0 rounded-full", DOT[t.status])} />
                              <span className="truncate">{t.name}</span>
                            </span>
                          ))}
                          {tasks.length > VISIBLE_CHIPS && (
                            <span className="px-1.5 text-[11px] text-muted-foreground">+{tasks.length - VISIBLE_CHIPS} more</span>
                          )}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
        {truncated && (
          <p className="border-t px-4 py-2 text-xs text-muted-foreground">
            Showing the first {query.data?.results.length} of {query.data?.count} tasks this month. Narrow the filters to see the rest.
          </p>
        )}
      </section>

      <aside className="rounded-xl border bg-card" aria-live="polite">
        <header className="border-b px-4 py-2.5">
          <h3 className="text-sm font-medium">{isToday(selected) ? "Today" : format(selected, "EEEE, d MMMM")}</h3>
          <p className="text-xs text-muted-foreground">
            {selectedTasks.length ? `${selectedTasks.length} due` : "Nothing due"}
          </p>
        </header>
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={selected.toDateString()}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.fast, ease: EASE_OUT }}
            className="divide-y"
          >
            {selectedTasks.length === 0 ? (
              <li className="flex flex-col items-center gap-2 px-4 py-8 text-center text-sm text-muted-foreground">
                <CalendarDaysIcon className="size-5" />
                Pick a day with a dot to see what&apos;s due.
              </li>
            ) : (
              selectedTasks.map((task) => (
                <li key={task.id}>
                  <Link
                    href={`/tasks/${task.id}`}
                    onPointerEnter={() => queryClient.prefetchQuery(taskQueries.detail(task.id))}
                    className="flex items-start gap-3 px-4 py-3 transition-colors duration-150 hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none"
                  >
                    <PriorityIcon value={task.priority} className="mt-1 shrink-0" />
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate text-sm", task.status === "completed" && "text-muted-foreground line-through")}>
                        {task.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {task.project_name} · {format(new Date(task.due_date!), "HH:mm")}
                      </span>
                    </span>
                    <StatusBadge value={task.status} />
                  </Link>
                </li>
              ))
            )}
          </motion.ul>
        </AnimatePresence>
      </aside>
    </div>
  );
}
