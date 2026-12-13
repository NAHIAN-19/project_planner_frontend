import { api } from "@/lib/api";
import type { AdminProject, AdminUser, CountByKey, Paginated, ProjectStatus } from "@/lib/types";

export interface Analytics {
  userActivity: { active_users_last_30_days: number; new_users_last_30_days: number };
  projects: { total_projects: number; projects_by_status: CountByKey[] };
  tasks: { total_tasks: number; tasks_by_status: CountByKey[] };
  subscriptions: {
    total_subscriptions: number;
    active_subscriptions: number;
    total_revenue: string | number | null;
    subscriptions_by_plan: CountByKey[];
  };
}

export const adminService = {
  async analytics(): Promise<Analytics> {
    const [userActivity, projects, tasks, subscriptions] = await Promise.all([
      api<Analytics["userActivity"]>("admins/analytics/user_activity"),
      api<Analytics["projects"]>("admins/analytics/project_stats"),
      api<Analytics["tasks"]>("admins/analytics/task_stats"),
      api<Analytics["subscriptions"]>("admins/analytics/subscription_stats"),
    ]);
    return { userActivity, projects, tasks, subscriptions };
  },
  health: () => api<Record<string, unknown>>("admins/system/check"),

  users: (params: { page?: number; search?: string; role?: string; is_active?: string }) => api<Paginated<AdminUser>>("admins/users", { query: params }),
  setUsersActive: (userIds: number[], active: boolean) =>
    api<{ status: string }>(`admins/users/${active ? "activate" : "deactivate"}`, {
      method: "POST",
      body: { user_ids: userIds },
    }),

  projects: (params: { page?: number; search?: string; status?: ProjectStatus | "" }) =>
    api<Paginated<AdminProject>>("admins/projects", { query: params }),
  deleteProject: (id: number) => api<void>(`admins/projects/${id}`, { method: "DELETE" }),
};
