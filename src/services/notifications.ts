import { api } from "@/lib/api";
import type { Envelope, Notification, NotificationPreferences, Paginated } from "@/lib/types";

export const notificationsService = {
  list: async (params: { page?: number; is_read?: boolean } = {}) =>
    (await api<Envelope<Paginated<Notification>>>("notifications", { query: params })).data,
  /** Marks the given notifications read, or all unread ones when `ids` is empty. */
  markRead: (ids: number[] = []) =>
    api<Envelope<{ marked_count: number }>>("notifications", { method: "POST", body: { ids } }),
  preferences: async () =>
    (await api<Envelope<NotificationPreferences>>("notifications/preferences")).data,
  updatePreferences: async (preferences: Record<string, boolean>) =>
    (await api<Envelope<NotificationPreferences>>("notifications/preferences", {
      method: "PATCH",
      body: { preferences },
    })).data,
};
