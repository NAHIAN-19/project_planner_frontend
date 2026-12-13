"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDaysIcon, KanbanSquareIcon, ListIcon, UserIcon } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { DataPagination } from "@/components/app/data-pagination";
import { EntityList, EntityRow, ListToolbar } from "@/components/app/entity-list";
import { FilterSelect } from "@/components/app/filter-select";
import { PageHeader } from "@/components/app/page-header";
import { PriorityIcon } from "@/components/app/priority";
import { SearchInput } from "@/components/app/search-input";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { TASK_PRIORITIES, TASK_STATUSES, toOptions } from "@/components/status-options";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useListState } from "@/hooks/use-list-state";
import { dueLabel, isLate } from "@/lib/format";
import { taskQueries } from "@/lib/queries";
import type { TaskPriority, TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

// The board and calendar are only needed in their own views, so they load on demand.
const TaskBoard = dynamic(() => import("./task-board").then((m) => m.TaskBoard), { loading: () => <ListSkeleton rows={6} /> });
const TaskCalendar = dynamic(() => import("./task-calendar").then((m) => m.TaskCalendar), { loading: () => <ListSkeleton rows={6} /> });

export type TaskView = "list" | "board" | "calendar";

const STATUS_OPTIONS = toOptions(TASK_STATUSES);
const PRIORITY_OPTIONS = toOptions(TASK_PRIORITIES);
const ORDERING = [
  { value: "due_date", label: "Due soonest" },
  { value: "-due_date", label: "Due latest" },
  { value: "-priority_rank", label: "Highest priority" },
  { value: "-created_at", label: "Newest" },
];

interface TaskListProps {
  initialStatus: TaskStatus | "";
  initialView: TaskView;
  initialMine: boolean;
}

export function TaskList({ initialStatus, initialView, initialMine }: TaskListProps) {
  const queryClient = useQueryClient();
  const list = useListState({
    view: initialView as TaskView,
    status: initialStatus as TaskStatus | "",
    priority: "" as TaskPriority | "",
    mine: (initialMine ? "true" : "") as "true" | "",
    ordering: "due_date",
  });
  const { view, ...filters } = list.filters;
  const isBoard = view === "board";
  const isCalendar = view === "calendar";

  const filtersFor = (page: number) => ({ page, search: list.debouncedSearch, ...filters });
  // The board groups by status itself, so it ignores the status filter.
  const query = useQuery({ ...taskQueries.list(filtersFor(list.page)), enabled: view === "list" });
  const filtered = !!list.debouncedSearch || !!filters.status || !!filters.priority || !!filters.mine;
  // Keeps the chosen view and sort, which aren't filters.
  const clearFilters = () => {
    list.setSearch("");
    list.setFilter("status", "");
    list.setFilter("priority", "");
    list.setFilter("mine", "");
  };

  return (
    <>
      <PageHeader
        title="Tasks"
        description="Tasks assigned to you and tasks in projects you manage."
        actions={
          <ToggleGroup
            type="single"
            variant="outline"
            value={view}
            onValueChange={(v) => v && list.setFilter("view", v as TaskView)}
            aria-label="Layout"
          >
            <ToggleGroupItem value="list" aria-label="List view" className="px-3">
              <ListIcon /> <span className="hidden sm:inline">List</span>
            </ToggleGroupItem>
            <ToggleGroupItem value="board" aria-label="Board view" className="px-3" onPointerEnter={() => import("./task-board")}>
              <KanbanSquareIcon /> <span className="hidden sm:inline">Board</span>
            </ToggleGroupItem>
            <ToggleGroupItem value="calendar" aria-label="Calendar view" className="px-3" onPointerEnter={() => import("./task-calendar")}>
              <CalendarDaysIcon /> <span className="hidden sm:inline">Calendar</span>
            </ToggleGroupItem>
          </ToggleGroup>
        }
      />
      <ListToolbar>
        <SearchInput value={list.search} onChange={list.setSearch} placeholder="Search tasks" />
        <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {!isBoard && (
            <FilterSelect
              label="Filter by status"
              allLabel="All statuses"
              value={filters.status}
              onChange={(v) => list.setFilter("status", v as TaskStatus | "")}
              options={STATUS_OPTIONS}
            />
          )}
          <FilterSelect
            label="Filter by priority"
            allLabel="Any priority"
            value={filters.priority}
            onChange={(v) => list.setFilter("priority", v as TaskPriority | "")}
            options={PRIORITY_OPTIONS}
          />
          {!isCalendar && (
            <FilterSelect
              label="Sort"
              value={filters.ordering}
              onChange={(v) => list.setFilter("ordering", v)}
              options={ORDERING}
            />
          )}
          <Toggle
            variant="outline"
            pressed={!!filters.mine}
            onPressedChange={(on) => list.setFilter("mine", on ? "true" : "")}
            aria-label="Only tasks assigned to me"
            className="justify-start px-3 sm:justify-center"
          >
            <UserIcon /> Assigned to me
          </Toggle>
        </div>
      </ListToolbar>

      {isCalendar ? (
        <TaskCalendar
          filters={{ search: list.debouncedSearch, status: filters.status, priority: filters.priority, mine: filters.mine }}
        />
      ) : isBoard ? (
        <TaskBoard
          filters={{ search: list.debouncedSearch, priority: filters.priority, mine: filters.mine, ordering: filters.ordering }}
          quickActions={!!filters.mine}
        />
      ) : query.isLoading ? (
        <ListSkeleton />
      ) : query.error ? (
        <ErrorState error={query.error} />
      ) : !query.data?.results.length ? (
        <EmptyState
          illustration={filtered ? "search" : "tasks"}
          title={filtered ? "No tasks match" : "No tasks yet"}
          description={filtered ? "Try another search or filter." : "Tasks show up here once you manage a project or someone assigns you one."}
          action={
            filtered ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button asChild variant="outline">
                <Link href="/projects">Go to projects</Link>
              </Button>
            )
          }
        />
      ) : (
        <div className={cn("transition-opacity duration-150", query.isPlaceholderData && "opacity-60")}>
          <EntityList>
            {query.data.results.map((task) => {
              const done = task.status === "completed";
              return (
                <EntityRow
                  key={task.id}
                  href={`/tasks/${task.id}`}
                  title={<span className={cn(done && "text-muted-foreground line-through")}>{task.name}</span>}
                  subtitle={task.project_name}
                  onPrefetch={() => queryClient.prefetchQuery(taskQueries.detail(task.id))}
                  meta={
                    <>
                      <PriorityIcon value={task.priority} />
                      <span className={cn("tabular-nums", isLate(task.due_date, done) && "text-destructive")}>
                        {dueLabel(task.due_date, done)}
                      </span>
                      <StatusBadge value={task.status} />
                    </>
                  }
                />
              );
            })}
          </EntityList>
          <DataPagination
            page={list.page}
            count={query.data.count}
            onPageChange={list.setPage}
            onPrefetch={(page) => queryClient.prefetchQuery(taskQueries.list(filtersFor(page)))}
          />
        </div>
      )}
    </>
  );
}
