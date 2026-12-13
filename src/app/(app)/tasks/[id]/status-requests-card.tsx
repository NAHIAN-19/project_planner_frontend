"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckIcon, XIcon } from "lucide-react";
import { useState } from "react";
import { LoadingButton } from "@/components/app/loading-button";
import { useAuth } from "@/components/auth-provider";
import { SectionCard } from "@/components/app/section-card";
import { ErrorState } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import { formatDateTime, timeAgo } from "@/lib/format";
import { statusRequestsService } from "@/services/tasks";

interface Props {
  taskId: number;
  /** Assignee of a task that needs approval, while it is active. */
  canRequest: boolean;
  /** Project owner or manager. Nobody decides on their own request. */
  canDecide: boolean;
}

type Decision = { id: number; action: "accept" | "reject" };

export function StatusRequestsCard({ taskId, canRequest, canDecide }: Props) {
  const { user } = useAuth();
  const [reason, setReason] = useState("");
  const key = ["tasks", "detail", taskId, "status-requests"];
  const query = useQuery({ queryKey: key, queryFn: () => statusRequestsService.list(taskId) });

  const create = useAction((text: string) => statusRequestsService.create(taskId, text), {
    success: "Completion requested. Whoever created the task will be notified.",
    invalidate: [key],
    onSuccess: () => setReason(""),
  });
  const decide = useAction(({ id, action }: Decision) => statusRequestsService.decide(id, action), {
    success: (_, { action }) => (action === "accept" ? "Request accepted. The task is completed." : "Request rejected."),
    invalidate: [["tasks"], ["dashboard"]],
  });

  const hasPending = query.data?.results.some((r) => r.status === "pending");
  const deciding = (id: number, action: Decision["action"]) =>
    decide.isPending && decide.variables?.id === id && decide.variables.action === action;

  return (
    <SectionCard title="Completion requests">
      {canRequest && !hasPending && (
        <form
          className="mb-4 space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate(reason.trim());
          }}
        >
          <Textarea
            rows={3}
            placeholder="What did you finish? (optional)"
            aria-label="Reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="resize-none"
          />
          <LoadingButton type="submit" size="sm" loading={create.isPending} className="w-full">
            Request completion
          </LoadingButton>
        </form>
      )}
      {query.isLoading ? (
        <Skeleton className="h-16" />
      ) : query.error ? (
        <ErrorState error={query.error} />
      ) : !query.data?.results.length ? (
        <p className="text-sm text-muted-foreground">No requests yet.</p>
      ) : (
        <ul className="space-y-3">
          {query.data.results.map((req) => (
            <li key={req.id} className="rounded-lg border p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{req.user_username}</span>
                <StatusBadge value={req.status} />
              </div>
              {req.reason && <p className="mt-1.5 text-muted-foreground">{req.reason}</p>}
              <p className="mt-1.5 text-xs text-muted-foreground" title={formatDateTime(req.request_time)}>
                {timeAgo(req.request_time)}
              </p>
              {canDecide && req.status === "pending" && req.user !== user?.id && (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <LoadingButton
                    size="sm"
                    loading={deciding(req.id, "accept")}
                    disabled={decide.isPending}
                    onClick={() => decide.mutate({ id: req.id, action: "accept" })}
                  >
                    <CheckIcon /> Accept
                  </LoadingButton>
                  <LoadingButton
                    size="sm"
                    variant="outline"
                    loading={deciding(req.id, "reject")}
                    disabled={decide.isPending}
                    onClick={() => decide.mutate({ id: req.id, action: "reject" })}
                  >
                    <XIcon /> Reject
                  </LoadingButton>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}
