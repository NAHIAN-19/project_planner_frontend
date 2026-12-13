"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { SendIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { BackLink } from "@/components/app/back-link";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { FilterSelect } from "@/components/app/filter-select";
import { LoadingButton } from "@/components/app/loading-button";
import { DURATION, EASE_OUT } from "@/components/app/motion";
import { PageHeader } from "@/components/app/page-header";
import { DetailSkeleton, ErrorState } from "@/components/app/states";
import { StatusBadge } from "@/components/app/status-badge";
import { useAuth } from "@/components/auth-provider";
import { TICKET_STATUS_LABEL, supportKeys } from "@/components/support/ticket-options";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import { formatDateTime } from "@/lib/format";
import type { SupportMessage, SupportTicketDetail, TicketStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { supportService } from "@/services/account";

const STATUS_OPTIONS = (Object.keys(TICKET_STATUS_LABEL) as TicketStatus[]).map((value) => ({
  value,
  label: TICKET_STATUS_LABEL[value],
}));

function Bubble({ message, mine }: { message: SupportMessage; mine: boolean }) {
  const name = message.from_staff ? (message.author ? `${message.author} (support)` : "Support") : message.author ?? "You";
  return (
    <motion.li
      layout="position"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: DURATION.base, ease: EASE_OUT }}
      className={cn("flex flex-col gap-1", mine ? "items-end" : "items-start")}
    >
      <div
        className={cn(
          "max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words sm:max-w-[75%]",
          mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-muted",
          message.id < 0 && "opacity-70",
        )}
      >
        {message.body}
      </div>
      <p className="px-1 text-xs text-muted-foreground">
        {name} · {message.id < 0 ? "Sending…" : formatDateTime(message.created_at)}
      </p>
    </motion.li>
  );
}

export function TicketThread({ id }: { id: number }) {
  const { user } = useAuth();
  const isStaff = user?.role === "admin";
  const queryClient = useQueryClient();
  const key = supportKeys.detail(id);
  const query = useQuery({ queryKey: key, queryFn: () => supportService.get(id) });
  const [draft, setDraft] = useState("");
  const [closing, setClosing] = useState(false);

  const reply = useAction((body: string) => supportService.reply(id, body), {
    success: "",
    invalidate: [key, ["support", "list"]],
    optimistic: (body) => {
      const before = queryClient.getQueryData<SupportTicketDetail>(key);
      if (!before) return;
      const temp: SupportMessage = {
        id: -Date.now(),
        body,
        from_staff: isStaff,
        created_at: new Date().toISOString(),
        author: user?.username ?? null,
      };
      queryClient.setQueryData<SupportTicketDetail>(key, { ...before, messages: [...before.messages, temp] });
      setDraft("");
      return () => {
        queryClient.setQueryData(key, before);
        setDraft(body);
      };
    },
  });

  const setStatus = useAction((status: TicketStatus) => supportService.setStatus(id, status), {
    success: (ticket) => (ticket.status === "closed" ? "Request closed." : `Marked as ${TICKET_STATUS_LABEL[ticket.status].toLowerCase()}.`),
    invalidate: [["support", "list"]],
    onSuccess: (ticket) => {
      queryClient.setQueryData<SupportTicketDetail>(key, (old) => (old ? { ...old, status: ticket.status } : old));
      setClosing(false);
    },
  });

  if (query.isLoading) return <DetailSkeleton />;
  if (query.error || !query.data) return <ErrorState error={query.error} title="Couldn't load this request" />;

  const ticket = query.data;
  const closed = ticket.status === "closed";
  const canReply = isStaff || !closed;
  const send = () => {
    const body = draft.trim();
    if (body && !reply.isPending) reply.mutate(body);
  };

  return (
    <>
      <BackLink href={isStaff && ticket.user !== user?.username ? "/admin" : "/support"}>
        {isStaff && ticket.user !== user?.username ? "Admin" : "Support"}
      </BackLink>
      <PageHeader
        title={ticket.subject}
        description={`${isStaff ? `${ticket.user} · ` : ""}${ticket.category_label} · opened ${formatDateTime(ticket.created_at)}`}
        actions={
          isStaff ? (
            <FilterSelect
              label="Request status"
              value={ticket.status}
              onChange={(value) => value && setStatus.mutate(value as TicketStatus)}
              options={STATUS_OPTIONS}
              className="sm:w-48"
            />
          ) : (
            <div className="flex items-center gap-2">
              <StatusBadge value={ticket.status} label={TICKET_STATUS_LABEL[ticket.status]} />
              {!closed && (
                <Button variant="outline" size="sm" onClick={() => setClosing(true)}>
                  Close request
                </Button>
              )}
            </div>
          )
        }
      />

      <Card className="gap-0 p-0">
        <ol className="flex flex-col gap-4 p-4 sm:p-6" aria-label="Messages">
          <AnimatePresence initial={false}>
            {ticket.messages.map((message) => (
              <Bubble key={message.id} message={message} mine={message.from_staff === isStaff} />
            ))}
          </AnimatePresence>
        </ol>

        <div className="border-t p-4 sm:p-6">
          {canReply ? (
            <form
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
            >
              <Textarea
                aria-label="Your reply"
                placeholder={isStaff ? "Reply to this person" : "Add a reply"}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
                    event.preventDefault();
                    send();
                  }
                }}
                maxLength={5000}
                rows={3}
                className="resize-none"
              />
              <div className="flex items-center justify-between gap-3">
                <p className="hidden text-xs text-muted-foreground sm:block">
                  {closed ? "Replying reopens this request." : "Press Ctrl or ⌘ and Enter to send."}
                </p>
                <LoadingButton type="submit" className="ml-auto" loading={reply.isPending} disabled={!draft.trim()}>
                  <SendIcon /> Send
                </LoadingButton>
              </div>
            </form>
          ) : (
            <p className="text-sm text-muted-foreground">This request is closed. Start a new one from Support if you need more help.</p>
          )}
        </div>
      </Card>

      <ConfirmDialog
        open={closing}
        onOpenChange={setClosing}
        title="Close this request?"
        description="Close it once your question is answered. You can start a new request any time."
        confirmLabel="Close request"
        loading={setStatus.isPending}
        onConfirm={() => setStatus.mutate("closed")}
      />
    </>
  );
}
