import { api } from "@/lib/api";
import type {
  Invitation,
  Paginated,
  Project,
  ProjectInput,
  ProjectMember,
  ProjectRole,
  ProjectRoleInput,
  ProjectRoles,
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

export const projectsService = {
  list: (filters: ProjectFilters = {}) => api<Paginated<ProjectListItem>>("projects", { query: { ...filters } }),
  get: (id: number) => api<Project>(`projects/${id}`),
  create: (input: ProjectInput) => api<{ id: number }>("projects", { method: "POST", body: input }),
  update: (id: number, input: Partial<ProjectInput> & { members?: number[] }) =>
    api<Project>(`projects/${id}`, { method: "PATCH", body: input }),
  remove: (id: number) => api<void>(`projects/${id}`, { method: "DELETE" }),

  /** Needs role.assign, and both the member and the role must rank below you. */
  setRole: (projectId: number, membershipId: number, roleId: number) =>
    api<ProjectMember>(`projects/${projectId}/members/${membershipId}`, { method: "PATCH", body: { role_id: roleId } }),
  /** Someone with member.remove removes a lower-ranked member, or a member leaves. */
  removeMember: (projectId: number, membershipId: number) =>
    api<void>(`projects/${projectId}/members/${membershipId}`, { method: "DELETE" }),

  roles: (projectId: number) => api<ProjectRoles>(`projects/${projectId}/roles`),
  createRole: (projectId: number, input: ProjectRoleInput) =>
    api<ProjectRole>(`projects/${projectId}/roles`, { method: "POST", body: input }),
  updateRole: (projectId: number, roleId: number, input: Partial<ProjectRoleInput>) =>
    api<ProjectRole>(`projects/${projectId}/roles/${roleId}`, { method: "PATCH", body: input }),
  /** Its members move to the default role. */
  deleteRole: (projectId: number, roleId: number) =>
    api<{ moved_members: number }>(`projects/${projectId}/roles/${roleId}`, { method: "DELETE" }),

  invitations: (projectId: number) =>
    api<Paginated<Invitation>>("projects/invite", { query: { project__id: projectId, ordering: "-created_at" } }),
  invite: (projectId: number, email: string) =>
    api<Invitation>("projects/invite", { method: "POST", body: { project: projectId, email } }),
  acceptInvitation: (token: string) =>
    api<{ message: string; project_name?: string }>("projects/invite/accept", { method: "POST", body: { token } }),
};
