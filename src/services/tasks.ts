import { api } from "@/lib/api";
import type {
  Comment,
  Paginated,
  StatusChangeRequest,
  StatusEnvelope,
  Task,
  TaskInput,
  TaskListItem,
  TaskStatus,
} from "@/lib/types";

export interface TaskFilters {
  page?: number;
  project?: number;
  status?: TaskStatus | "";
  search?: string;
  ordering?: string;
}

export const tasksService = {
  list: (filters: TaskFilters = {}) => api<Paginated<TaskListItem>>("tasks", { query: { ...filters } }),
  get: async (id: number) => (await api<StatusEnvelope<Task>>(`tasks/${id}`)).data,
  create: async (projectId: number, input: TaskInput) =>
    (await api<StatusEnvelope<{ id: number }>>("tasks", {
      method: "POST",
      body: { ...input, project: projectId },
    })).data,
  update: async (id: number, input: Partial<TaskInput>) =>
    (await api<StatusEnvelope<Task>>(`tasks/${id}`, { method: "PATCH", body: input })).data,
  remove: (id: number) => api<void>(`tasks/${id}`, { method: "DELETE" }),
  /** Assignees mark a task complete directly when it does not need approval. */
  complete: (id: number) => api<{ detail: string }>(`tasks/status/change/${id}`, { method: "PATCH", body: { status: "completed" } }),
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
    api<StatusEnvelope<StatusChangeRequest>>(`tasks/status/change/requests/${id}/action`, {
      method: "POST",
      body: { action },
    }),
  remove: (id: number) => api<void>(`tasks/status/change/requests/${id}`, { method: "DELETE" }),
};
