import { api } from "@/lib/api";
import type { Notification, NotificationPreferences, Paginated } from "@/lib/types";

export const notificationsService = {
  list: (params: { page?: number; is_read?: boolean } = {}) =>
    api<Paginated<Notification>>("notifications", { query: params }),
  /** Marks the given notifications read, or all unread ones when `ids` is empty. */
  markRead: (ids: number[] = []) => api<{ marked_count: number }>("notifications", { method: "POST", body: { ids } }),
  preferences: () => api<NotificationPreferences>("notifications/preferences"),
  updatePreferences: (preferences: Record<string, boolean>) =>
    api<NotificationPreferences>("notifications/preferences", { method: "PATCH", body: { preferences } }),
};
