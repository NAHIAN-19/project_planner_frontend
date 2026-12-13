import type { ProjectRole, ProjectStatus } from "@/lib/types";

/**
 * What a role may do in a project. Mirrors the API's checks so the UI only
 * offers actions that will succeed; the API still enforces every one.
 */
export function projectPermissions(role: ProjectRole | null | undefined, status?: ProjectStatus) {
  const isOwner = role === "owner";
  const manages = isOwner || role === "manager";
  // On-hold and completed projects are locked; a not-started project can still be planned.
  const open = status !== "on_hold" && status !== "completed";
  return {
    editProject: isOwner && status !== "completed",
    deleteProject: isOwner,
    changeRoles: isOwner && open,
    removeMembers: isOwner && open,
    leave: !!role && !isOwner,
    manageTasks: manages && open,
    invite: manages && open,
    decideRequests: manages,
  };
}

export type ProjectPermissions = ReturnType<typeof projectPermissions>;

/** Rows of the permissions overview, from most to least privileged. */
export const ROLE_CAPABILITIES: Array<{ label: string; roles: ProjectRole[] }> = [
  { label: "Edit or delete the project", roles: ["owner"] },
  { label: "Change roles and remove members", roles: ["owner"] },
  { label: "Create, edit and assign tasks", roles: ["owner", "manager"] },
  { label: "Invite people", roles: ["owner", "manager"] },
  { label: "Approve completion requests", roles: ["owner", "manager"] },
  { label: "Work on assigned tasks and comment", roles: ["owner", "manager", "member"] },
];

export const ROLE_LABEL: Record<ProjectRole, string> = { owner: "Owner", manager: "Manager", member: "Member" };
