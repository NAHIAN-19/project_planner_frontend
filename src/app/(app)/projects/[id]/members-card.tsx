"use client";

import { UserMinusIcon } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { SectionCard } from "@/components/app/section-card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatDate, initials } from "@/lib/format";
import type { Project, ProjectMember } from "@/lib/types";

interface MembersCardProps {
  project: Project;
  isOwner: boolean;
  saving: boolean;
  onChangeMembers: (memberIds: number[]) => void;
}

export function MembersCard({ project, isOwner, saving, onChangeMembers }: MembersCardProps) {
  const [removing, setRemoving] = useState<ProjectMember | null>(null);

  return (
    <SectionCard title="Members" description={`${project.members.length} in this project`}>
      <ul className="-my-1 space-y-1">
        {project.members.map((member) => (
          <li key={member.id} className="group flex items-center gap-3 rounded-md py-1.5">
            <Avatar className="size-8">
              <AvatarFallback className="text-xs">{initials(member.user)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{member.user}</p>
              <p className="text-xs text-muted-foreground">Joined {formatDate(member.joined_at)}</p>
            </div>
            {member.user_id === project.owner.id ? (
              <Badge variant="secondary" className="font-normal">
                Owner
              </Badge>
            ) : (
              isOwner && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove ${member.user}`}
                      onClick={() => setRemoving(member)}
                      className="text-muted-foreground opacity-100 transition-opacity hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                    >
                      <UserMinusIcon />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Remove</TooltipContent>
                </Tooltip>
              )
            )}
          </li>
        ))}
      </ul>
      <ConfirmDialog
        open={!!removing}
        onOpenChange={(open) => !open && setRemoving(null)}
        title="Remove member?"
        description={`${removing?.user ?? "This person"} will lose access to this project and its tasks.`}
        confirmLabel="Remove"
        loading={saving}
        onConfirm={() => {
          if (!removing) return;
          onChangeMembers(project.members.map((m) => m.user_id).filter((id) => id !== removing.user_id));
          setRemoving(null);
        }}
      />
    </SectionCard>
  );
}
