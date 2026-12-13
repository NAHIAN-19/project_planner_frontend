"use client";

import { useQuery } from "@tanstack/react-query";
import { InfoIcon, MoreHorizontalIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BackLink } from "@/components/app/back-link";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { FormDialog } from "@/components/app/form-dialog";
import { FadeIn } from "@/components/app/motion";
import { SectionCard } from "@/components/app/section-card";
import { DetailSkeleton, ErrorState } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { useAuth } from "@/components/auth-provider";
import { ProjectForm } from "@/components/projects/project-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAction } from "@/hooks/use-action";
import { formatDate } from "@/lib/format";
import { projectPermissions } from "@/lib/permissions";
import { projectQueries } from "@/lib/queries";
import { projectsService } from "@/services/projects";
import { InvitationsCard } from "./invitations-card";
import { MembersCard } from "./members-card";
import { RolesCard } from "./roles-card";
import { ProjectTasksCard } from "./project-tasks-card";

export function ProjectDetail({ id }: { id: number }) {
  const router = useRouter();
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const query = useQuery(projectQueries.detail(id));

  const update = useAction((input: Parameters<typeof projectsService.update>[1]) => projectsService.update(id, input), {
    success: "Project updated.",
    invalidate: [["projects"], ["dashboard"]],
    onSuccess: () => setEditing(false),
  });
  const remove = useAction(() => projectsService.remove(id), {
    success: "Project deleted.",
    invalidate: [["projects", "list"], ["dashboard"]],
    onSuccess: () => router.replace("/projects"),
  });

  if (query.isLoading) return <DetailSkeleton />;
  if (query.error || !query.data) return <ErrorState error={query.error} />;

  const project = query.data;
  const isOwner = project.owner.id === user?.id;
  const can = projectPermissions(project.my_access, project.status);
  const readOnly = project.status === "completed";

  return (
    <>
      <BackLink href="/projects">Projects</BackLink>
      <FadeIn className="mb-6 flex items-start justify-between gap-4 sm:mb-8">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-xl font-semibold tracking-tight break-words sm:text-2xl">{project.name}</h1>
            <StatusBadge value={project.status} />
          </div>
          <dl className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
            <div>
              <dt className="sr-only">Owner</dt>
              <dd>Owned by {isOwner ? "you" : project.owner.username}</dd>
            </div>
            {project.my_access?.role && !isOwner && (
              <div>
                <dt className="sr-only">Your role</dt>
                <dd>Your role: {project.my_access.role.name}</dd>
              </div>
            )}
            <div>
              <dt className="sr-only">Due</dt>
              <dd>Due {formatDate(project.due_date)}</dd>
            </div>
            <div>
              <dt className="sr-only">Size</dt>
              <dd className="tabular-nums">
                {project.total_tasks} tasks · {project.total_member_count} members
              </dd>
            </div>
          </dl>
        </div>
        {(can.editProject || can.deleteProject) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Project actions" className="shrink-0">
                <MoreHorizontalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {can.editProject && (
                <>
                  <DropdownMenuItem onSelect={() => setEditing(true)}>
                    <PencilIcon /> Edit project
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)}>
                <Trash2Icon /> Delete project
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </FadeIn>

      {(readOnly || project.status === "on_hold") && (
        <Alert className="mb-6">
          <InfoIcon />
          <AlertDescription>
            {readOnly
              ? "This project is completed, so it can no longer be changed."
              : "This project is on hold. Tasks can't be added or changed until it's resumed."}
          </AlertDescription>
        </Alert>
      )}

      <FadeIn delay={0.04} className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <SectionCard title="Description">
            <p className="text-sm whitespace-pre-wrap text-muted-foreground">{project.description || "No description."}</p>
          </SectionCard>
          <ProjectTasksCard project={project} canManage={can.manageTasks} />
        </div>
        <div className="min-w-0 space-y-6">
          <MembersCard project={project} can={can} />
          {can.invite && <InvitationsCard projectId={project.id} />}
          <RolesCard projectId={project.id} can={can} />
        </div>
      </FadeIn>

      <FormDialog open={editing} onOpenChange={setEditing} title="Edit project">
        <ProjectForm
          initial={{ ...project, description: project.description ?? "" }}
          submitLabel="Save changes"
          loading={update.isPending}
          onSubmit={(input) => update.mutate(input)}
          onCancel={() => setEditing(false)}
        />
      </FormDialog>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title="Delete this project?"
        description={`"${project.name}" and all of its tasks will be deleted. This can't be undone.`}
        confirmLabel="Delete project"
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </>
  );
}
