import { api } from "@/lib/api";
import type {
  Comment,
  Paginated,
  StatusChangeRequest,
  Task,
  TaskInput,
  TaskListItem,
  TaskPriority,
  TaskStatus,
} from "@/lib/types";

export interface TaskFilters {
  page?: number;
  page_size?: number;
  project?: number;
  status?: TaskStatus | "";
  priority?: TaskPriority | "";
  /** "true" lists only tasks assigned to the signed-in user. */
  mine?: "true" | "";
  search?: string;
  ordering?: string;
  /** ISO datetimes bounding due_date, used by the calendar to load one month. */
  due_date__gte?: string;
  due_date__lte?: string;
}

/** Statuses an assignee may set themselves. */
export type AssigneeStatus = "in_progress" | "completed";

export const tasksService = {
  list: (filters: TaskFilters = {}) => api<Paginated<TaskListItem>>("tasks", { query: { ...filters } }),
  get: (id: number) => api<Task>(`tasks/${id}`),
  create: (projectId: number, input: TaskInput) =>
    api<{ id: number }>("tasks", { method: "POST", body: { ...input, project: projectId } }),
  update: (id: number, input: Partial<TaskInput>) => api<Task>(`tasks/${id}`, { method: "PATCH", body: input }),
  remove: (id: number) => api<void>(`tasks/${id}`, { method: "DELETE" }),
  /**
   * Assignees start a task, or finish one that does not need approval.
   * Returns the updated task so the caller can write it straight into the cache.
   */
  setStatus: (id: number, status: AssigneeStatus) =>
    api<Task>(`tasks/status/change/${id}`, { method: "PATCH", body: { status } }),
};

export const commentsService = {
  list: (taskId: number, page = 1) =>
    api<Paginated<Comment>>("tasks/comments", { query: { task_id: taskId, page, ordering: "created_at" } }),
  replies: (commentId: number) => api<Paginated<Comment>>(`tasks/comments/${commentId}/replies`),
  create: (taskId: number, content: string, parent?: number) =>
    api<Comment>("tasks/comments", { method: "POST", body: { task: taskId, content, parent: parent ?? null } }),
  update: (id: number, content: string) =>
    api<Comment>(`tasks/comments/${id}`, { method: "PUT", body: { content } }),
  remove: (id: number) => api<void>(`tasks/comments/${id}`, { method: "DELETE" }),
};

export const statusRequestsService = {
  list: (taskId: number) =>
    api<Paginated<StatusChangeRequest>>("tasks/status/change/requests", { query: { task_id: taskId } }),
  create: (taskId: number, reason: string) =>
    api<StatusChangeRequest>("tasks/status/change/requests", { method: "POST", body: { task: taskId, reason } }),
  decide: (id: number, action: "accept" | "reject") =>
    api<StatusChangeRequest>(`tasks/status/change/requests/${id}/action`, {
      method: "POST",
      body: { action },
    }),
  remove: (id: number) => api<void>(`tasks/status/change/requests/${id}`, { method: "DELETE" }),
};
