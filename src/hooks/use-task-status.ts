"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useAction } from "@/hooks/use-action";
import { taskQueries } from "@/lib/queries";
import type { Paginated, Task, TaskListItem } from "@/lib/types";
import { tasksService, type AssigneeStatus } from "@/services/tasks";

const SUCCESS: Record<AssigneeStatus, string> = {
  in_progress: "Task started.",
  completed: "Task marked completed.",
};

/**
 * An assignee starts or finishes a task. The new status shows at once in the
 * task's page and in every cached list (so a board card moves straight away),
 * and goes back if the server refuses. The response then replaces the detail
 * cache; lists and the dashboard refetch only if they are on screen.
 */
export function useTaskStatus() {
  const queryClient = useQueryClient();
  return useAction(
    ({ id, status }: { id: number; status: AssigneeStatus }) => tasksService.setStatus(id, status),
    {
      success: (_task, { status }) => SUCCESS[status],
      invalidate: [["tasks", "list"], ["dashboard"]],
      optimistic: async ({ id, status }) => {
        await queryClient.cancelQueries({ queryKey: ["tasks"] });
        const detailKey = taskQueries.detail(id).queryKey;
        const detail = queryClient.getQueryData<Task>(detailKey);
        const lists = queryClient.getQueriesData<Paginated<TaskListItem>>({ queryKey: ["tasks", "list"] });
        if (detail) queryClient.setQueryData(detailKey, { ...detail, status });
        for (const [key, page] of lists) {
          if (!page?.results.some((task) => task.id === id)) continue;
          queryClient.setQueryData<Paginated<TaskListItem>>(key, {
            ...page,
            results: page.results.map((task) => (task.id === id ? { ...task, status } : task)),
          });
        }
        return () => {
          if (detail) queryClient.setQueryData(detailKey, detail);
          for (const [key, page] of lists) queryClient.setQueryData(key, page);
        };
      },
      onSuccess: (task) => queryClient.setQueryData(taskQueries.detail(task.id).queryKey, task),
    },
  );
}
