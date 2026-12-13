import { api } from "@/lib/api";
import type {
  Envelope,
  Invitation,
  Paginated,
  Project,
  ProjectInput,
  ProjectMember,
  ProjectRole,
  ProjectListItem,
  ProjectStatus,
} from "@/lib/types";

export interface ProjectFilters {
  page?: number;
  page_size?: number;
  search?: string;
  status?: ProjectStatus | "";
  ordering?: string;
}

/** The list view nests its envelope inside the paginator: {count, results: {data: [...]}}. */
type ProjectListResponse = Omit<Paginated<never>, "results"> & { results: Envelope<ProjectListItem[]> };

export const projectsService = {
  async list(filters: ProjectFilters = {}): Promise<Paginated<ProjectListItem>> {
    const res = await api<ProjectListResponse>("projects", { query: { ...filters } });
    return { count: res.count, next: res.next, previous: res.previous, results: res.results.data };
  },
  get: (id: number) => api<Project>(`projects/${id}`),
  create: async (input: ProjectInput) =>
    (await api<Envelope<{ id: number }>>("projects", { method: "POST", body: input })).data,
  update: async (id: number, input: Partial<ProjectInput> & { members?: number[] }) =>
    (await api<Envelope<Project>>(`projects/${id}`, { method: "PATCH", body: input })).data,
  remove: (id: number) => api<void>(`projects/${id}`, { method: "DELETE" }),

  /** Owner only. Managers plan tasks and invite; members work on their own tasks. */
  setRole: (projectId: number, membershipId: number, role: Exclude<ProjectRole, "owner">) =>
    api<ProjectMember>(`projects/${projectId}/members/${membershipId}`, { method: "PATCH", body: { role } }),
  /** The owner removes someone, or a member removes themself to leave. */
  removeMember: (projectId: number, membershipId: number) =>
    api<void>(`projects/${projectId}/members/${membershipId}`, { method: "DELETE" }),

  invitations: (projectId: number) =>
    api<Paginated<Invitation>>("projects/invite", { query: { project__id: projectId, ordering: "-created_at" } }),
  invite: (projectId: number, email: string) =>
    api<Invitation>("projects/invite", { method: "POST", body: { project: projectId, email } }),
  acceptInvitation: (token: string) =>
    api<{ message: string; project_name?: string }>("projects/invite/accept", { method: "POST", body: { token } }),
};
