"use client";

import { useQuery } from "@tanstack/react-query";
import { CrownIcon, MoreHorizontalIcon, PencilIcon, PlusIcon, StarIcon, Trash2Icon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { FormDialog } from "@/components/app/form-dialog";
import { DURATION, EASE_OUT } from "@/components/app/motion";
import { SectionCard } from "@/components/app/section-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAction } from "@/hooks/use-action";
import { OWNER_RANK, PERMISSION_LABEL, PERMISSION_ORDER, type ProjectPermissions } from "@/lib/permissions";
import { projectQueries } from "@/lib/queries";
import type { ProjectRole, ProjectRoleInput } from "@/lib/types";
import { projectsService } from "@/services/projects";
import { RoleForm } from "./role-form";

interface RolesCardProps {
  projectId: number;
  can: ProjectPermissions;
}

/** The project's roles, highest rank first. Everyone sees them; role.manage can change those below them. */
export function RolesCard({ projectId, can }: RolesCardProps) {
  const query = useQuery(projectQueries.roles(projectId));
  const [editing, setEditing] = useState<ProjectRole | "new" | null>(null);
  const [deleting, setDeleting] = useState<ProjectRole | null>(null);
  const invalidate = [["projects", "detail", projectId]];

  const save = useAction(
    (input: ProjectRoleInput) =>
      editing && editing !== "new"
        ? projectsService.updateRole(projectId, editing.id, input)
        : projectsService.createRole(projectId, input),
    { success: (role) => `${role.name} saved.`, invalidate, onSuccess: () => setEditing(null) },
  );
  const remove = useAction((role: ProjectRole) => projectsService.deleteRole(projectId, role.id), {
    success: (res, role) =>
      res.moved_members ? `${role.name} deleted. ${res.moved_members} moved to the default role.` : `${role.name} deleted.`,
    invalidate,
    onSuccess: () => setDeleting(null),
  });

  const roles = query.data?.roles ?? [];
  const catalogue = query.data?.permissions ?? [];

  return (
    <SectionCard
      title="Roles"
      description="Higher ranks manage lower ones."
      action={
        can.manageRoles && (
          <Button variant="ghost" size="sm" onClick={() => setEditing("new")} className="-mr-2">
            <PlusIcon /> New
          </Button>
        )
      }
    >
      {query.isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : (
        <ul className="-my-1 divide-y">
          <li className="flex items-start gap-3 py-2.5">
            <RankChip rank={OWNER_RANK} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-sm font-medium">
                <CrownIcon className="size-3.5 text-warning" /> Owner
              </p>
              <p className="text-xs text-muted-foreground">Everything, including deleting the project.</p>
            </div>
          </li>
          <AnimatePresence initial={false}>
            {roles.map((role) => {
              const editable = can.manageRoles && role.rank < can.rank;
              return (
                <motion.li
                  key={role.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: DURATION.base, ease: EASE_OUT }}
                  className="group flex items-start gap-3 overflow-hidden py-2.5"
                >
                  <RankChip rank={role.rank} />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
                      <span className="truncate">{role.name}</span>
                      {role.is_default && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <StarIcon className="size-3.5 fill-current text-muted-foreground" aria-label="Default role" />
                          </TooltipTrigger>
                          <TooltipContent>New members get this role</TooltipContent>
                        </Tooltip>
                      )}
                      <span className="text-xs font-normal text-muted-foreground tabular-nums">
                        {role.member_count} {role.member_count === 1 ? "person" : "people"}
                      </span>
                    </p>
                    {role.permissions.length ? (
                      <div className="flex flex-wrap gap-1">
                        {PERMISSION_ORDER.filter((code) => role.permissions.includes(code)).map((code) => (
                          <Badge key={code} variant="outline" className="font-normal text-muted-foreground">
                            {PERMISSION_LABEL[code]}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">Works on their own tasks and comments.</p>
                    )}
                  </div>
                  {editable && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`Actions for ${role.name}`}
                          className="text-muted-foreground transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 sm:data-[state=open]:opacity-100"
                        >
                          <MoreHorizontalIcon />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onSelect={() => setEditing(role)}>
                          <PencilIcon /> Edit
                        </DropdownMenuItem>
                        {!role.is_default && (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(role)}>
                              <Trash2Icon /> Delete
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}

      <FormDialog
        open={!!editing}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editing === "new" ? "New role" : `Edit ${editing?.name ?? "role"}`}
        description="Pick what people with this role can do."
      >
        {editing && (
          <RoleForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? undefined : editing}
            catalogue={catalogue}
            maxRank={can.rank}
            grantable={can.grantable}
            loading={save.isPending}
            onSubmit={(input) => save.mutate(input)}
            onCancel={() => setEditing(null)}
          />
        )}
      </FormDialog>
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting?.name ?? "role"}?`}
        description={
          deleting?.member_count
            ? `${deleting.member_count} ${deleting.member_count === 1 ? "person moves" : "people move"} to the default role.`
            : "Nobody has this role."
        }
        confirmLabel="Delete role"
        loading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </SectionCard>
  );
}

function RankChip({ rank }: { rank: number }) {
  return (
    <span
      aria-label={`Rank ${rank}`}
      className="mt-0.5 inline-flex h-6 w-9 shrink-0 items-center justify-center rounded-md bg-muted font-mono text-xs text-muted-foreground tabular-nums"
    >
      {rank}
    </span>
  );
}
