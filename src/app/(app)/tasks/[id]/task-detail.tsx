"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, MoreHorizontalIcon, PencilIcon, PlayIcon, ShieldCheckIcon, Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BackLink } from "@/components/app/back-link";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { FormDialog } from "@/components/app/form-dialog";
import { LoadingButton } from "@/components/app/loading-button";
import { FadeIn } from "@/components/app/motion";
import { PriorityLabel } from "@/components/app/priority";
import { SectionCard } from "@/components/app/section-card";
import { DetailSkeleton, ErrorState } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { useAuth } from "@/components/auth-provider";
import { TaskForm } from "@/components/tasks/task-form";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAction } from "@/hooks/use-action";
import { projectPermissions } from "@/lib/permissions";
import { useTaskStatus } from "@/hooks/use-task-status";
import { dueLabel, formatDate, initials, isLate, timeAgo } from "@/lib/format";
import { projectQueries, taskQueries } from "@/lib/queries";
import type { TaskInput } from "@/lib/types";
import { cn } from "@/lib/utils";
import { tasksService } from "@/services/tasks";
import { CommentsCard } from "./comments-card";
import { StatusRequestsCard } from "./status-requests-card";

export function TaskDetail({ id }: { id: number }) {
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const taskQuery = useQuery(taskQueries.detail(id));
  const task = taskQuery.data;
  // The project gives the owner, the member list for the edit form and the back link.
  const projectQuery = useQuery({ ...projectQueries.detail(task?.project ?? 0), enabled: !!task });
  const project = projectQuery.data;

  const update = useAction((input: TaskInput) => tasksService.update(id, input), {
    success: "Task updated.",
    invalidate: [["tasks", "list"], ["dashboard"]],
    onSuccess: (updated) => {
      // The PATCH response is the full task, so no refetch is needed here.
      queryClient.setQueryData(taskQueries.detail(id).queryKey, updated);
      setEditing(false);
    },
  });
  const remove = useAction(() => tasksService.remove(id), {
    success: "Task deleted.",
    invalidate: [["tasks", "list"], ["projects", "detail", task?.project], ["dashboard"]],
    onSuccess: () => router.replace(project ? `/projects/${project.id}` : "/tasks"),
  });
  const setStatus = useTaskStatus();

  if (taskQuery.isLoading) return <DetailSkeleton />;
  if (taskQuery.error || !task) return <ErrorState error={taskQuery.error} />;

  const can = projectPermissions(project?.my_access, project?.status);
  const canManage = can.manageTasks;
  const isAssignee = !!user && task.assignments_.some((a) => a.user === user.id);
  const isActive = task.status === "in_progress" || task.status === "overdue";
  const done = task.status === "completed";
  const canStart = isAssignee && task.status === "not_started";
  const canComplete = isAssignee && !task.need_approval && !done;

  return (
    <>
      <BackLink href={project ? `/projects/${project.id}` : "/tasks"}>{project ? project.name : "Tasks"}</BackLink>
      <FadeIn className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-xl font-semibold tracking-tight break-words sm:text-2xl">{task.name}</h1>
            <StatusBadge value={task.status} />
          </div>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <PriorityLabel value={task.priority} className="text-sm" />
            <span className={cn(isLate(task.due_date, done) && "text-destructive")} title={formatDate(task.due_date)}>
              {dueLabel(task.due_date, done)}
            </span>
            <span>Updated {timeAgo(task.updated_at)}</span>
            {task.need_approval && (
              <span className="inline-flex items-center gap-1">
                <ShieldCheckIcon className="size-3.5" /> Needs approval
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {canStart && (
            <LoadingButton
              variant={canComplete ? "outline" : "default"}
              loading={setStatus.isPending && setStatus.variables?.status === "in_progress"}
              disabled={setStatus.isPending}
              onClick={() => setStatus.mutate({ id, status: "in_progress" })}
              className="flex-1 sm:flex-none"
            >
              <PlayIcon /> Start task
            </LoadingButton>
          )}
          {canComplete && (
            <LoadingButton
              loading={setStatus.isPending && setStatus.variables?.status === "completed"}
              disabled={setStatus.isPending}
              onClick={() => setStatus.mutate({ id, status: "completed" })}
              className="flex-1 sm:flex-none"
            >
              <CheckIcon /> Mark completed
            </LoadingButton>
          )}
          {canManage && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="icon" aria-label="Task actions">
                  <MoreHorizontalIcon />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem disabled={!project} onSelect={() => setEditing(true)}>
                  <PencilIcon /> Edit task
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)}>
                  <Trash2Icon /> Delete task
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </FadeIn>

      <FadeIn delay={0.04} className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <SectionCard title="Description">
            <p className="text-sm whitespace-pre-wrap text-muted-foreground">{task.description || "No description."}</p>
          </SectionCard>
          <CommentsCard taskId={task.id} />
        </div>
        <div className="min-w-0 space-y-6">
          <SectionCard title="Assignees" description={task.assignments_.length ? undefined : "Nobody is assigned yet."}>
            {task.assignments_.length > 0 && (
              <ul className="space-y-3">
                {task.assignments_.map((a) => (
                  <li key={a.id} className="flex items-center gap-3">
                    <Avatar className="size-7">
                      <AvatarFallback className="text-[11px]">{initials(a.username)}</AvatarFallback>
                    </Avatar>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">{a.username}</span>
                    <span className="text-xs text-muted-foreground">since {formatDate(a.assigned_at)}</span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
          {(task.need_approval || canManage) && (
            <StatusRequestsCard
              taskId={task.id}
              canRequest={isAssignee && task.need_approval && isActive}
              canDecide={can.decideRequests}
            />
          )}
        </div>
      </FadeIn>

      <FormDialog open={editing} onOpenChange={setEditing} title="Edit task">
        {project && (
          <TaskForm
            members={project.members}
            initial={{ ...task, assignees: task.assignments_.map((a) => a.user) }}
            submitLabel="Save changes"
            loading={update.isPending}
            onSubmit={(input) => update.mutate(input)}
            onCancel={() => setEditing(false)}
          />
        )}
      </FormDialog>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title="Delete this task?"
        description={`"${task.name}" and its comments will be deleted. Assignees will be notified.`}
        confirmLabel="Delete task"
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </>
  );
}
