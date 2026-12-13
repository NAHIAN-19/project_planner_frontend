"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarIcon, FolderIcon, PencilIcon } from "lucide-react";
import Link from "next/link";
import { FadeIn, StaggerItem, StaggerList } from "@/components/app/motion";
import { PresenceDot, presenceLabel } from "@/components/app/presence";
import { SectionCard } from "@/components/app/section-card";
import { EmptyState, ErrorState } from "@/components/app/states";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import { formatDate, initials } from "@/lib/format";
import { mediaUrl } from "@/lib/image";
import { peopleQueries, projectQueries } from "@/lib/queries";

function ProfileSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="flex items-center gap-4">
        <Skeleton className="size-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-32" />
        </div>
      </div>
      <Skeleton className="h-40" />
    </div>
  );
}

export function ProfileView({ username }: { username: string }) {
  const query = useQuery(peopleQueries.profile(username));
  const queryClient = useQueryClient();

  if (query.isLoading) return <ProfileSkeleton />;
  if (query.error instanceof ApiError && query.error.status === 404) {
    return (
      <EmptyState
        illustration="people"
        title="No one by that name"
        description={`There's no active account called ${username}.`}
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard">Back to dashboard</Link>
          </Button>
        }
      />
    );
  }
  if (query.error || !query.data) return <ErrorState error={query.error} />;

  const person = query.data;
  const fullName = [person.first_name, person.last_name].filter(Boolean).join(" ");
  const status = presenceLabel(person.presence);

  return (
    <FadeIn className="mx-auto grid max-w-3xl gap-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="relative w-fit">
          <Avatar className="size-20">
            {person.avatar && <AvatarImage src={mediaUrl(person.avatar)} alt="" className="object-cover" loading="eager" />}
            <AvatarFallback className="text-xl">{initials(fullName || person.username)}</AvatarFallback>
          </Avatar>
          <PresenceDot presence={person.presence} className="right-1 bottom-1 size-3.5 ring-[3px] ring-background" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-semibold">{fullName || person.username}</h1>
          <p className="truncate text-sm text-muted-foreground">
            @{person.username}
            {person.job_title && <> · {person.job_title}</>}
          </p>
          {status && (
            <p className={person.presence.online ? "mt-1 text-xs font-medium text-success" : "mt-1 text-xs text-muted-foreground"}>
              {status}
            </p>
          )}
        </div>
        {person.is_me && (
          <Button asChild variant="outline" size="sm" className="w-fit">
            <Link href="/settings">
              <PencilIcon />
              Edit profile
            </Link>
          </Button>
        )}
      </header>

      {person.bio && <p className="text-[15px] leading-relaxed text-pretty">{person.bio}</p>}

      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <CalendarIcon className="size-4" />
        Joined {formatDate(person.date_joined)}
      </div>

      <SectionCard
        title={person.is_me ? "Your projects" : "Projects you share"}
        description={person.is_me ? "The first few, by name." : "Only projects you're both part of are shown."}
      >
        {person.shared_projects.length === 0 ? (
          <p className="text-sm text-muted-foreground">You aren&apos;t in any projects together yet.</p>
        ) : (
          <StaggerList className="grid gap-1 sm:grid-cols-2">
            {person.shared_projects.map((project) => (
              <StaggerItem key={project.id}>
                <Link
                  href={`/projects/${project.id}`}
                  onMouseEnter={() => queryClient.prefetchQuery(projectQueries.detail(project.id))}
                  onFocus={() => queryClient.prefetchQuery(projectQueries.detail(project.id))}
                  className="flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none active:scale-[0.99]"
                >
                  <FolderIcon className="size-4 text-muted-foreground" />
                  <span className="truncate">{project.name}</span>
                </Link>
              </StaggerItem>
            ))}
          </StaggerList>
        )}
      </SectionCard>
    </FadeIn>
  );
}
