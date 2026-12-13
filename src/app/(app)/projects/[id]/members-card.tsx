"use client";

import { LogOutIcon, UserMinusIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { DURATION, EASE_OUT } from "@/components/app/motion";
import { SectionCard } from "@/components/app/section-card";
import { useAuth } from "@/components/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useAction } from "@/hooks/use-action";
import { formatDate, initials } from "@/lib/format";
import { ROLE_LABEL, type ProjectPermissions } from "@/lib/permissions";
import type { Project, ProjectMember, ProjectRole } from "@/lib/types";
import { projectsService } from "@/services/projects";
import { RolesPopover } from "./roles-popover";

type AssignableRole = Exclude<ProjectRole, "owner">;

interface MembersCardProps {
  project: Project;
  can: ProjectPermissions;
}

// Owner first, then managers, then members, each group by join date.
const ORDER: Record<ProjectRole, number> = { owner: 0, manager: 1, member: 2 };

export function MembersCard({ project, can }: MembersCardProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [removing, setRemoving] = useState<ProjectMember | null>(null);
  const [leaving, setLeaving] = useState(false);
  const invalidate = [["projects"], ["tasks", "list"], ["dashboard"]];

  const setRole = useAction(
    ({ member, role }: { member: ProjectMember; role: AssignableRole }) => projectsService.setRole(project.id, member.id, role),
    { success: (m) => `${m.user} is now a ${ROLE_LABEL[m.role].toLowerCase()}.`, invalidate: [["projects", "detail", project.id]] },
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

  const members = [...project.members].sort(
    (a, b) => ORDER[a.role] - ORDER[b.role] || a.joined_at.localeCompare(b.joined_at),
  );
  const me = members.find((m) => m.user_id === user?.id);

  return (
    <SectionCard
      title="Members"
      description={`${members.length} in this project`}
      action={<RolesPopover />}
    >
      <ul className="-my-1 space-y-1">
        <AnimatePresence initial={false}>
          {members.map((member) => {
            const isMe = member.user_id === user?.id;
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
                <Avatar className="size-8">
                  <AvatarFallback className="text-xs">{initials(member.user)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {member.user}
                    {isMe && <span className="font-normal text-muted-foreground"> (you)</span>}
                  </p>
                  <p className="text-xs text-muted-foreground">Joined {formatDate(member.joined_at)}</p>
                </div>
                {member.role !== "owner" && can.changeRoles ? (
                  <Select
                    value={member.role}
                    disabled={setRole.isPending && setRole.variables?.member.id === member.id}
                    onValueChange={(role) => setRole.mutate({ member, role: role as AssignableRole })}
                  >
                    <SelectTrigger size="sm" aria-label={`Role for ${member.user}`} className="w-[6.5rem] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="end">
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="member">Member</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Badge variant={member.role === "member" ? "outline" : "secondary"} className="font-normal">
                    {ROLE_LABEL[member.role]}
                  </Badge>
                )}
                {member.role !== "owner" && can.removeMembers && (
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
