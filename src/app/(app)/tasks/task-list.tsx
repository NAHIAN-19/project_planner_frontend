"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ListChecksIcon } from "lucide-react";
import { DataPagination } from "@/components/app/data-pagination";
import { EntityList, EntityRow, ListToolbar } from "@/components/app/entity-list";
import { FilterSelect } from "@/components/app/filter-select";
import { PageHeader } from "@/components/app/page-header";
import { SearchInput } from "@/components/app/search-input";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { TASK_STATUSES, toOptions } from "@/components/status-options";
import { useListState } from "@/hooks/use-list-state";
import { dueLabel, isLate } from "@/lib/format";
import { taskQueries } from "@/lib/queries";
import type { TaskStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS = toOptions(TASK_STATUSES);
const ORDERING = [
  { value: "due_date", label: "Due soonest" },
  { value: "-due_date", label: "Due latest" },
  { value: "-created_at", label: "Newest" },
];

export function TaskList({ initialStatus }: { initialStatus: TaskStatus | "" }) {
  const queryClient = useQueryClient();
  const list = useListState({ status: initialStatus as TaskStatus | "", ordering: "due_date" });

  const filtersFor = (page: number) => ({ page, search: list.debouncedSearch, ...list.filters });
  const query = useQuery(taskQueries.list(filtersFor(list.page)));
  const filtered = !!list.debouncedSearch || !!list.filters.status;

  return (
    <>
      <PageHeader title="Tasks" description="Tasks assigned to you and tasks in projects you own." />
      <ListToolbar>
        <SearchInput value={list.search} onChange={list.setSearch} placeholder="Search tasks" />
        <FilterSelect
          label="Filter by status"
          allLabel="All statuses"
          value={list.filters.status}
          onChange={(v) => list.setFilter("status", v as TaskStatus | "")}
          options={STATUS_OPTIONS}
        />
        <FilterSelect label="Sort" value={list.filters.ordering} onChange={(v) => list.setFilter("ordering", v)} options={ORDERING} />
      </ListToolbar>

      {query.isLoading ? (
        <ListSkeleton />
      ) : query.error ? (
        <ErrorState error={query.error} />
      ) : !query.data?.results.length ? (
        <EmptyState
          icon={<ListChecksIcon />}
          title={filtered ? "No tasks match" : "No tasks yet"}
          description={filtered ? "Try another search or status." : "Tasks show up here once you own a project or someone assigns you one."}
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
                  onPrefetch={() => queryClient.prefetchQuery(taskQueries.detail(task.id))}
                  meta={
                    <>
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
