"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DataPagination } from "@/components/app/data-pagination";
import { FormDialog } from "@/components/app/form-dialog";
import { StaggerItem, StaggerList } from "@/components/app/motion";
import { SectionCard } from "@/components/app/section-card";
import { ErrorState } from "@/components/app/states";
import { PriorityIcon } from "@/components/app/priority";
import { StatusBadge } from "@/components/app/status-badge";
import { TaskForm } from "@/components/tasks/task-form";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAction } from "@/hooks/use-action";
import { dueLabel, isLate } from "@/lib/format";
import { taskQueries } from "@/lib/queries";
import type { Project, TaskInput } from "@/lib/types";
import { cn } from "@/lib/utils";
import { tasksService } from "@/services/tasks";

/** The backend only allows new tasks while a project is active. */
const ACCEPTS_TASKS = new Set(["in_progress", "overdue"]);

export function ProjectTasksCard({ project, isOwner }: { project: Project; isOwner: boolean }) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const filtersFor = (p: number) => ({ project: project.id, page: p, ordering: "due_date" });
  const query = useQuery(taskQueries.list(filtersFor(page)));

  const create = useAction((input: TaskInput) => tasksService.create(project.id, input), {
    success: "Task created.",
    invalidate: [["tasks", "list"], ["projects", "detail", project.id], ["dashboard"]],
    onSuccess: () => setCreating(false),
  });

  const canCreate = isOwner && ACCEPTS_TASKS.has(project.status);

  return (
    <SectionCard
      title="Tasks"
      description={isOwner && !canCreate ? "Set the project to In progress to add tasks." : undefined}
      action={
        canCreate && (
          <Button size="sm" variant="outline" onClick={() => setCreating(true)}>
            <PlusIcon /> New task
          </Button>
        )
      }
    >
      {query.isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : query.error ? (
        <ErrorState error={query.error} />
      ) : !query.data?.results.length ? (
        <p className="py-6 text-center text-sm text-muted-foreground">No tasks yet.</p>
      ) : (
        <>
          <StaggerList className="-mx-2 space-y-0.5">
            {query.data.results.map((task) => {
              const done = task.status === "completed";
              return (
                <StaggerItem key={task.id}>
                  <Link
                    href={`/tasks/${task.id}`}
                    onMouseEnter={() => queryClient.prefetchQuery(taskQueries.detail(task.id))}
                    className="flex flex-col gap-1 rounded-md px-2 py-2.5 transition-colors duration-150 hover:bg-muted/60 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
                  >
                    <span className={cn("min-w-0 truncate text-sm font-medium", done && "text-muted-foreground line-through")}>
                      {task.name}
                    </span>
                    <span className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
                      <PriorityIcon value={task.priority} />
                      <span className={cn("tabular-nums", isLate(task.due_date, done) && "text-destructive")}>
                        {dueLabel(task.due_date, done)}
                      </span>
                      <StatusBadge value={task.status} />
                    </span>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerList>
          <DataPagination
            page={page}
            count={query.data.count}
            onPageChange={setPage}
            onPrefetch={(p) => queryClient.prefetchQuery(taskQueries.list(filtersFor(p)))}
          />
        </>
      )}
      <FormDialog open={creating} onOpenChange={setCreating} title="New task" description={`In ${project.name}`}>
        <TaskForm
          members={project.members}
          submitLabel="Create task"
          loading={create.isPending}
          onSubmit={(input) => create.mutate(input)}
          onCancel={() => setCreating(false)}
        />
      </FormDialog>
    </SectionCard>
  );
}
