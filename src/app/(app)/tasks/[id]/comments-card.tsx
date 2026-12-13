"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquareIcon, MoreHorizontalIcon, PencilIcon, ReplyIcon, Trash2Icon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { DataPagination } from "@/components/app/data-pagination";
import { LoadingButton } from "@/components/app/loading-button";
import { DURATION, EASE_OUT } from "@/components/app/motion";
import { SectionCard } from "@/components/app/section-card";
import { ErrorState } from "@/components/app/states";
import { useAuth } from "@/components/auth-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "@/hooks/use-action";
import { formatDateTime, initials, timeAgo } from "@/lib/format";
import type { Comment } from "@/lib/types";
import { commentsService } from "@/services/tasks";

/** The API allows three levels: comment, reply, reply to a reply. */
const MAX_DEPTH = 3;
const COMMENTS = ["comments"] as const;

function CommentBox({
  placeholder,
  submitLabel,
  initial = "",
  loading,
  autoFocus,
  onSubmit,
  onCancel,
}: {
  placeholder: string;
  submitLabel: string;
  initial?: string;
  loading?: boolean;
  autoFocus?: boolean;
  onSubmit: (content: string) => void;
  onCancel?: () => void;
}) {
  const [content, setContent] = useState(initial);
  const submit = () => {
    if (!content.trim()) return;
    onSubmit(content.trim());
    if (!initial) setContent("");
  };
  return (
    <form
      className="space-y-2"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <Textarea
        rows={2}
        placeholder={placeholder}
        aria-label={placeholder}
        value={content}
        autoFocus={autoFocus}
        onChange={(e) => setContent(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
          if (e.key === "Escape") onCancel?.();
        }}
        className="min-h-16 resize-none"
      />
      <div className="flex items-center justify-end gap-2">
        {onCancel && (
          <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <LoadingButton type="submit" size="sm" loading={loading} disabled={!content.trim()}>
          {submitLabel}
        </LoadingButton>
      </div>
    </form>
  );
}

const reveal = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: "auto" },
  exit: { opacity: 0, height: 0 },
  transition: { duration: DURATION.base, ease: EASE_OUT },
};

function CommentItem({ comment, taskId, depth }: { comment: Comment; taskId: number; depth: number }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [mode, setMode] = useState<"view" | "edit" | "reply">("view");
  const [showReplies, setShowReplies] = useState(false);
  const repliesOptions = { queryKey: [...COMMENTS, comment.id, "replies"], queryFn: () => commentsService.replies(comment.id) };

  const replies = useQuery({ ...repliesOptions, enabled: showReplies });

  const edit = useAction((content: string) => commentsService.update(comment.id, content), {
    success: "Comment updated.",
    invalidate: [[...COMMENTS]],
    onSuccess: () => setMode("view"),
  });
  const remove = useAction(() => commentsService.remove(comment.id), {
    success: "Comment deleted.",
    invalidate: [[...COMMENTS]],
  });
  const reply = useAction((content: string) => commentsService.create(taskId, content, comment.id), {
    success: "Reply posted.",
    invalidate: [[...COMMENTS]],
    onSuccess: () => {
      setMode("view");
      setShowReplies(true);
    },
  });

  const isAuthor = user?.id === comment.author;

  return (
    <li>
      <div className="group flex gap-3">
        <Avatar className="mt-0.5 size-7 shrink-0">
          <AvatarFallback className="text-[11px]">{initials(comment.author_username)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-medium">{comment.author_username}</span>
            <time className="shrink-0 text-xs text-muted-foreground" dateTime={comment.created_at} title={formatDateTime(comment.created_at)}>
              {timeAgo(comment.created_at)}
            </time>
            {isAuthor && mode === "view" && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Comment actions"
                    className="ml-auto text-muted-foreground opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 data-[state=open]:opacity-100"
                  >
                    <MoreHorizontalIcon />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => setMode("edit")}>
                    <PencilIcon /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem variant="destructive" disabled={remove.isPending} onSelect={() => remove.mutate()}>
                    <Trash2Icon /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          {mode === "edit" ? (
            <div className="mt-2">
              <CommentBox
                placeholder="Edit comment"
                submitLabel="Save"
                initial={comment.content}
                loading={edit.isPending}
                autoFocus
                onSubmit={(content) => edit.mutate(content)}
                onCancel={() => setMode("view")}
              />
            </div>
          ) : (
            <p className="mt-0.5 text-sm whitespace-pre-wrap break-words text-foreground/90">{comment.content}</p>
          )}
          <div className="mt-1 -ml-2 flex flex-wrap items-center">
            {depth < MAX_DEPTH && mode === "view" && (
              <Button variant="ghost" size="xs" className="text-muted-foreground" onClick={() => setMode("reply")}>
                <ReplyIcon /> Reply
              </Button>
            )}
            {comment.has_replies && (
              <Button
                variant="ghost"
                size="xs"
                className="text-muted-foreground"
                onMouseEnter={() => !showReplies && queryClient.prefetchQuery(repliesOptions)}
                onClick={() => setShowReplies((v) => !v)}
              >
                {showReplies ? "Hide replies" : `${comment.reply_count} ${comment.reply_count === 1 ? "reply" : "replies"}`}
              </Button>
            )}
          </div>
          <AnimatePresence initial={false}>
            {mode === "reply" && (
              <motion.div key="reply" {...reveal} className="overflow-hidden">
                <div className="pt-2 pb-1">
                  <CommentBox
                    placeholder="Write a reply"
                    submitLabel="Reply"
                    loading={reply.isPending}
                    autoFocus
                    onSubmit={(content) => reply.mutate(content)}
                    onCancel={() => setMode("view")}
                  />
                </div>
              </motion.div>
            )}
            {showReplies && (
              <motion.div key="replies" {...reveal} className="overflow-hidden">
                <div className="mt-2 border-l pl-4">
                  {replies.isLoading ? (
                    <Skeleton className="h-10" />
                  ) : replies.error ? (
                    <ErrorState error={replies.error} />
                  ) : (
                    <ul className="space-y-4">
                      {replies.data?.results.map((child) => (
                        <CommentItem key={child.id} comment={child} taskId={taskId} depth={depth + 1} />
                      ))}
                    </ul>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </li>
  );
}

export function CommentsCard({ taskId }: { taskId: number }) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const optionsFor = (p: number) => ({ queryKey: [...COMMENTS, taskId, p], queryFn: () => commentsService.list(taskId, p) });
  const query = useQuery(optionsFor(page));
  const create = useAction((content: string) => commentsService.create(taskId, content), {
    success: "Comment posted.",
    invalidate: [[...COMMENTS]],
  });

  return (
    <SectionCard title="Comments" description={query.data ? `${query.data.count} so far` : undefined}>
      <CommentBox placeholder="Write a comment" submitLabel="Comment" loading={create.isPending} onSubmit={(c) => create.mutate(c)} />
      <div className="mt-6">
        {query.isLoading ? (
          <div className="space-y-4">
            {[0, 1].map((i) => (
              <div key={i} className="flex gap-3">
                <Skeleton className="size-7 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : query.error ? (
          <ErrorState error={query.error} />
        ) : !query.data?.results.length ? (
          <p className="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground">
            <MessageSquareIcon className="size-4" /> No comments yet.
          </p>
        ) : (
          <>
            <ul className="space-y-5">
              {query.data.results.map((comment) => (
                <CommentItem key={comment.id} comment={comment} taskId={taskId} depth={1} />
              ))}
            </ul>
            <DataPagination
              page={page}
              count={query.data.count}
              onPageChange={setPage}
              onPrefetch={(p) => queryClient.prefetchQuery(optionsFor(p))}
            />
          </>
        )}
      </div>
    </SectionCard>
  );
}
