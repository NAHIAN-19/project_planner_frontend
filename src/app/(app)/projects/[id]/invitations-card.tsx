"use client";

import { useQuery } from "@tanstack/react-query";
import { MailIcon } from "lucide-react";
import { useState } from "react";
import { LoadingButton } from "@/components/app/loading-button";
import { SectionCard } from "@/components/app/section-card";
import { ErrorState } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAction } from "@/hooks/use-action";
import { formatDate } from "@/lib/format";
import { projectQueries } from "@/lib/queries";
import { projectsService } from "@/services/projects";

export function InvitationsCard({ projectId }: { projectId: number }) {
  const [email, setEmail] = useState("");
  const options = projectQueries.invitations(projectId);
  const query = useQuery(options);

  const invite = useAction((value: string) => projectsService.invite(projectId, value), {
    success: (_, value) => `Invitation sent to ${value}.`,
    invalidate: [options.queryKey],
    onSuccess: () => setEmail(""),
  });

  return (
    <SectionCard title="Invitations" description="Invitations expire after 7 days.">
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (email.trim()) invite.mutate(email.trim());
        }}
      >
        <div className="relative min-w-0 flex-1">
          <MailIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="email"
            required
            placeholder="teammate@example.com"
            aria-label="Email to invite"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="pl-8"
          />
        </div>
        <LoadingButton type="submit" loading={invite.isPending}>
          Invite
        </LoadingButton>
      </form>

      <div className="mt-4">
        {query.isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-9" />
            <Skeleton className="h-9" />
          </div>
        ) : query.error ? (
          <ErrorState error={query.error} />
        ) : !query.data?.results.length ? (
          <p className="text-sm text-muted-foreground">No invitations sent yet.</p>
        ) : (
          <ul className="divide-y">
            {query.data.results.map((inv) => (
              <li key={inv.id} className="flex items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm">{inv.email}</p>
                  <p className="text-xs text-muted-foreground">
                    {inv.accepted ? `Accepted ${formatDate(inv.accepted_at)}` : `Expires ${formatDate(inv.expires_at)}`}
                  </p>
                </div>
                <StatusBadge value={inv.accepted ? "approved" : "pending"} label={inv.accepted ? "Accepted" : "Pending"} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </SectionCard>
  );
}
