"use client";

import { useQuery } from "@tanstack/react-query";
import { CrownIcon, LogOutIcon, UserMinusIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { DURATION, EASE_OUT } from "@/components/app/motion";
import { SectionCard } from "@/components/app/section-card";
import { useAuth } from "@/components/auth-provider";
import Link from "next/link";
import { PresenceDot, presenceLabel } from "@/components/app/presence";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAction } from "@/hooks/use-action";
import { formatDate, initials } from "@/lib/format";
import type { ProjectPermissions } from "@/lib/permissions";
import { projectQueries } from "@/lib/queries";
import type { Project, ProjectMember } from "@/lib/types";
import { projectsService } from "@/services/projects";

interface MembersCardProps {
  project: Project;
  can: ProjectPermissions;
}

const roleName = (member: ProjectMember) => (member.is_owner ? "Owner" : (member.role?.name ?? "Member"));

export function MembersCard({ project, can }: MembersCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [removing, setRemoving] = useState<ProjectMember | null>(null);
  const [leaving, setLeaving] = useState(false);
  const invalidate = [["projects"], ["tasks", "list"], ["dashboard"]];

  // Roles load only for people who can hand them out.
  const roles = useQuery({ ...projectQueries.roles(project.id), enabled: can.assignRoles });
  const assignable = (roles.data?.roles ?? []).filter((role) => role.rank < can.rank);

  const setRole = useAction(
    ({ member, roleId }: { member: ProjectMember; roleId: number }) => projectsService.setRole(project.id, member.id, roleId),
    { success: (m) => `${m.user} is now ${roleName(m)}.`, invalidate: [["projects", "detail", project.id]] },
  );
  const remove = useAction((member: ProjectMember) => projectsService.removeMember(project.id, member.id), {
    success: (_, m) => `${m.user} was removed from the project.`,
    invalidate,
    onSuccess: () => setRemoving(null),
  });
  const leave = useAction((member: ProjectMember) => projectsService.removeMember(project.id, member.id), {
    success: `You left ${project.name}.`,
    invalidate,
    onSuccess: () => router.replace("/projects"),
  });

  // Highest rank first, then by join date.
  const members = [...project.members].sort((a, b) => b.rank - a.rank || a.joined_at.localeCompare(b.joined_at));
  const me = members.find((m) => m.user_id === user?.id);

  return (
    <SectionCard
      title="Members"
      description={`${members.length} in this project`}
    >
      <ul className="-my-1 space-y-1">
        <AnimatePresence initial={false}>
          {members.map((member) => {
            const isMe = member.user_id === user?.id;
            // You can only act on people ranked below you.
            const outranked = !member.is_owner && member.rank < can.rank;
            const canAssign = can.assignRoles && outranked && member.role?.id != null && assignable.length > 0;
            return (
              <motion.li
                key={member.id}
                layout
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: DURATION.base, ease: EASE_OUT }}
                className="group flex items-center gap-3 rounded-md py-1.5"
              >
                <span className="relative shrink-0">
                  <Avatar className="size-8">
                    <AvatarFallback className="text-xs">{initials(member.user)}</AvatarFallback>
                  </Avatar>
                  <PresenceDot presence={member.presence} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    <Link
                      href={`/people/${encodeURIComponent(member.user)}`}
                      className="underline-offset-4 transition-colors hover:underline focus-visible:underline focus-visible:outline-none"
                    >
                      {member.user}
                    </Link>
                    {isMe && <span className="font-normal text-muted-foreground"> (you)</span>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {(!isMe && presenceLabel(member.presence)) || `Joined ${formatDate(member.joined_at)}`}
                  </p>
                </div>
                {canAssign ? (
                  <Select
                    value={String(member.role?.id)}
                    disabled={setRole.isPending && setRole.variables?.member.id === member.id}
                    onValueChange={(value) => setRole.mutate({ member, roleId: Number(value) })}
                  >
                    <SelectTrigger size="sm" aria-label={`Role for ${member.user}`} className="w-[7.5rem] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="end">
                      {assignable.map((role) => (
                        <SelectItem key={role.id} value={String(role.id)}>
                          {role.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge variant={member.is_owner ? "secondary" : "outline"} className="max-w-[7.5rem] gap-1 font-normal">
                    {member.is_owner && <CrownIcon className="size-3" />}
                    <span className="truncate">{roleName(member)}</span>
                  </Badge>
                )}
                {can.removeMembers && outranked && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove ${member.user}`}
                        onClick={() => setRemoving(member)}
                        className="text-muted-foreground transition-opacity hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                      >
                        <UserMinusIcon />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Remove</TooltipContent>
                  </Tooltip>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>

      {can.leave && me && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLeaving(true)}
          className="mt-3 -ml-2 text-muted-foreground hover:text-destructive"
        >
          <LogOutIcon /> Leave project
        </Button>
      )}

      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove ${removing?.user ?? "member"}?`}
        description="They'll lose access to this project, and their task assignments here will be removed."
        confirmLabel="Remove"
        loading={remove.isPending}
        onConfirm={() => removing && remove.mutate(removing)}
      />
      <ConfirmDialog
        open={leaving}
        onOpenChange={setLeaving}
        title={`Leave ${project.name}?`}
        description="You'll lose access to this project, and your task assignments here will be removed. Someone will have to invite you to come back."
        confirmLabel="Leave project"
        loading={leave.isPending}
        onConfirm={() => me && leave.mutate(me)}
      />
    </SectionCard>
  );
}
