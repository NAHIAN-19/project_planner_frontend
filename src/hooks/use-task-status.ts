"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useAction } from "@/hooks/use-action";
import { taskQueries } from "@/lib/queries";
import { tasksService, type AssigneeStatus } from "@/services/tasks";

const SUCCESS: Record<AssigneeStatus, string> = {
  in_progress: "Task started.",
  completed: "Task marked completed.",
};

/**
 * An assignee starts or finishes a task. The response carries the updated
 * task, so the detail cache is written directly instead of refetched; lists
 * and the dashboard are marked stale and refetch only if they are on screen.
 */
export function useTaskStatus() {
  const queryClient = useQueryClient();
  return useAction(
    ({ id, status }: { id: number; status: AssigneeStatus }) => tasksService.setStatus(id, status),
    {
      success: (_task, { status }) => SUCCESS[status],
      invalidate: [["tasks", "list"], ["dashboard"]],
      onSuccess: (task) => queryClient.setQueryData(taskQueries.detail(task.id).queryKey, task),
    },
  );
}
