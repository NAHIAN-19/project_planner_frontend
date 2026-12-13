"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LifeBuoyIcon, MessageSquareIcon } from "lucide-react";
import { useState } from "react";
import { DataPagination } from "@/components/app/data-pagination";
import { EntityList, EntityRow, ListToolbar } from "@/components/app/entity-list";
import { FilterSelect } from "@/components/app/filter-select";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";
import { supportService } from "@/services/account";
import { supportKeys, TICKET_STATUS_FILTERS, TICKET_STATUS_LABEL } from "./ticket-options";

interface TicketListProps {
  /** "all" is the admin queue: every user's requests, oldest waiting first is up to the server. */
  scope?: "all";
  emptyAction?: React.ReactNode;
}

export function TicketList({ scope, emptyAction }: TicketListProps) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("active");
  const [page, setPage] = useState(1);

  const paramsFor = (p: number) => ({ page: p, status, ...(scope ? { scope } : {}) });
  const optionsFor = (p: number) => ({ queryKey: supportKeys.list(paramsFor(p)), queryFn: () => supportService.list(paramsFor(p)) });
  const query = useQuery({ ...optionsFor(page), placeholderData: (prev) => prev });

  return (
    <>
      <ListToolbar>
        <FilterSelect
          label="Filter by status"
          value={status}
          onChange={(value) => {
            setStatus(value || "active");
            setPage(1);
          }}
          options={TICKET_STATUS_FILTERS}
          className="sm:w-52"
        />
      </ListToolbar>
      {query.isLoading ? (
        <ListSkeleton rows={4} />
      ) : query.error ? (
        <ErrorState error={query.error} />
      ) : !query.data?.results.length ? (
        <EmptyState
          icon={<LifeBuoyIcon />}
          title={status === "active" ? "No open requests" : "No requests here"}
          description={
            scope ? "Requests from people show up here." : status === "active" ? "Ask us anything and we'll reply on this page." : undefined
          }
          action={status === "active" ? emptyAction : undefined}
        />
      ) : (
        <div className={cn("transition-opacity duration-150", query.isPlaceholderData && "opacity-60")}>
          <EntityList>
            {query.data.results.map((ticket) => (
              <EntityRow
                key={ticket.id}
                href={`/support/${ticket.id}`}
                title={ticket.subject}
                subtitle={
                  <>
                    {scope && <span className="text-foreground">{ticket.user} · </span>}
                    {ticket.category_label} · {timeAgo(ticket.last_message_at ?? ticket.updated_at)}
                  </>
                }
                onPrefetch={() =>
                  queryClient.prefetchQuery({ queryKey: supportKeys.detail(ticket.id), queryFn: () => supportService.get(ticket.id) })
                }
                meta={
                  <>
                    {!!ticket.message_count && (
                      <span className="flex items-center gap-1 tabular-nums" aria-label={`${ticket.message_count} messages`}>
                        <MessageSquareIcon className="size-3.5" /> {ticket.message_count}
                      </span>
                    )}
                    <StatusBadge value={ticket.status} label={TICKET_STATUS_LABEL[ticket.status]} />
                  </>
                }
              />
            ))}
          </EntityList>
          <DataPagination
            page={page}
            count={query.data.count}
            onPageChange={setPage}
            onPrefetch={(p) => queryClient.prefetchQuery(optionsFor(p))}
          />
        </div>
      )}
    </>
  );
}
