import type { PermissionCode, ProjectAccess, ProjectStatus } from "@/lib/types";

export const OWNER_RANK = 100;
export const MAX_ROLE_RANK = 99;

/**
 * What the signed-in user may do in a project, from the access the API sends.
 * The UI only offers actions that will succeed; the API still enforces every one.
 */
export function projectPermissions(access: ProjectAccess | null | undefined, status?: ProjectStatus) {
  const has = (code: PermissionCode | "project.delete") => !!access?.permissions.includes(code);
  // On-hold and completed projects are locked; a not-started project can still be planned.
  const open = status !== "on_hold" && status !== "completed";
  return {
    rank: access?.rank ?? 0,
    isOwner: !!access?.is_owner,
    editProject: has("project.edit") && status !== "completed",
    deleteProject: has("project.delete"),
    replaceMembers: !!access?.is_owner && status !== "completed",
    assignRoles: has("role.assign") && open,
    manageRoles: has("role.manage"),
    removeMembers: has("member.remove") && open,
    leave: !!access && !access.is_owner,
    manageTasks: has("task.manage") && open,
    invite: has("member.invite") && open,
    decideRequests: has("request.decide"),
    /** Permissions you can hand out when creating or editing a role. */
    grantable: (access?.permissions ?? []).filter((code): code is PermissionCode => code !== "project.delete"),
  };
}

export type ProjectPermissions = ReturnType<typeof projectPermissions>;

/** Short labels for permission chips; the API sends the longer description. */
export const PERMISSION_LABEL: Record<PermissionCode, string> = {
  "project.edit": "Edit project",
  "task.manage": "Manage tasks",
  "request.decide": "Approve requests",
  "member.invite": "Invite",
  "member.remove": "Remove members",
  "role.assign": "Assign roles",
  "role.manage": "Manage roles",
};

export const PERMISSION_ORDER = Object.keys(PERMISSION_LABEL) as PermissionCode[];
