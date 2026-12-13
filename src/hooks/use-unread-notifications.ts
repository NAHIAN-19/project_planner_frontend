"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { useAction } from "@/hooks/use-action";
import type { Notification, Paginated } from "@/lib/types";
import { notificationsService } from "@/services/notifications";

export const UNREAD_KEY = ["notifications", { page: 1, is_read: false }] as const;

/**
 * First page of unread notifications. The count badge, the header popover and
 * the dashboard share this one cached request.
 */
export function useUnreadNotifications() {
  const { user } = useAuth();
  return useQuery({
    queryKey: UNREAD_KEY,
    queryFn: () => notificationsService.list({ page: 1, is_read: false }),
    enabled: !!user,
    staleTime: 60_000,
  });
}

/**
 * Marks notifications read (all unread ones when `ids` is empty). The badge,
 * the popover and the list change at once, and go back if the request fails.
 */
export function useMarkRead() {
  const queryClient = useQueryClient();
  return useAction((ids: number[]) => notificationsService.markRead(ids), {
    success: (res, ids) => (ids.length ? "" : `Marked ${res.marked_count} as read.`),
    invalidate: [["notifications"], ["dashboard"]],
    optimistic: async (ids) => {
      await queryClient.cancelQueries({ queryKey: ["notifications"] });
      const snapshot = queryClient.getQueriesData<Paginated<Notification>>({ queryKey: ["notifications"] });
      const affected = (n: Notification) => !n.is_read && (ids.length === 0 || ids.includes(n.id));
      for (const [key, page] of snapshot) {
        if (!page?.results) continue;
        const unreadOnly = (key[1] as { is_read?: boolean } | undefined)?.is_read === false;
        const removed = page.results.filter(affected).length;
        if (!removed) continue;
        queryClient.setQueryData<Paginated<Notification>>(key, {
          ...page,
          count: unreadOnly ? Math.max(0, page.count - removed) : page.count,
          results: unreadOnly
            ? page.results.filter((n) => !affected(n))
            : page.results.map((n) => (affected(n) ? { ...n, is_read: true } : n)),
        });
      }
      return () => snapshot.forEach(([key, page]) => queryClient.setQueryData(key, page));
    },
  });
}
