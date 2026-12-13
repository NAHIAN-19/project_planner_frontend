"use client";

import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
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
