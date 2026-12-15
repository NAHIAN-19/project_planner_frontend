import { api, uploadApi } from "@/lib/api";
import type {
  AdminPayment,
  BillingConfig,
  Paginated,
  Payment,
  PaymentMethod,
  Plan,
  Profile,
  PublicProfile,
  Subscription,
  SupportMessage,
  SupportTicket,
  SupportTicketDetail,
  TicketCategory,
  TicketStatus,
  UserSessionInfo,
} from "@/lib/types";

export interface ProfileUpdate {
  first_name?: string;
  last_name?: string;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  phone_number?: string | null;
  date_of_birth?: string | null;
  pending_email?: string;
  job_title?: string;
  bio?: string;
  show_presence?: boolean;
}

interface ProfileUpdateResponse {
  message: string;
  profile: Profile;
  email_status: "verified" | "pending_verification";
  email_change?: string;
}

export interface AvatarUrls {
  avatar: string | null;
  avatar_small: string | null;
}

export const profileService = {
  get: () => api<Profile>("users/profile"),
  update: (input: ProfileUpdate) => api<ProfileUpdateResponse>("users/profile", { method: "PATCH", body: input }),
  /** The server crops, strips metadata and stores 512px and 128px WebP copies. */
  uploadAvatar: (image: Blob, name: string, onProgress?: (fraction: number) => void) => {
    const form = new FormData();
    form.append("image", image, name);
    return uploadApi<AvatarUrls>("users/profile/avatar", form, onProgress);
  },
  removeAvatar: () => api<null>("users/profile/avatar", { method: "DELETE" }),
};

export const peopleService = {
  get: (username: string) => api<PublicProfile>(`users/people/${encodeURIComponent(username)}`),
};

export const sessionsService = {
  list: () => api<UserSessionInfo[]>("users/sessions"),
  revoke: (id: string) => api<void>(`users/sessions/${id}`, { method: "DELETE" }),
  revokeOthers: () => api<{ revoked: number }>("users/sessions/revoke-others", { method: "POST" }),
};

export const billingService = {
  config: () => api<BillingConfig>("subscriptions/config"),
  plans: () => api<Plan[]>("subscriptions/plans"),
  current: () => api<Subscription>("subscriptions/me"),
  payments: (page = 1) => api<Paginated<Payment>>("subscriptions/payments", { query: { page } }),
  /** Returns a Stripe Checkout URL; the browser is sent there to pay. */
  checkout: (planId: number) =>
    api<{ checkout_url: string }>("subscriptions/checkout-session", { method: "POST", body: { plan_id: planId } }),
  payManually: (input: { plan_id: number; method: PaymentMethod; reference: string; note?: string }) =>
    api<Payment>("subscriptions/manual-payments", { method: "POST", body: input }),
  cancel: () => api<Subscription>("subscriptions/cancel", { method: "POST" }),
  review: (params: { status?: string; page?: number }) =>
    api<Paginated<AdminPayment>>("subscriptions/admin/payments", { query: params }),
  decide: (id: number, approve: boolean, note = "") =>
    api<AdminPayment>(`subscriptions/admin/payments/${id}/review`, { method: "POST", body: { approve, note } }),
};

export const supportService = {
  list: (params: { page?: number; status?: string; scope?: "all" } = {}) =>
    api<Paginated<SupportTicket>>("support/tickets", { query: params }),
  get: (id: number) => api<SupportTicketDetail>(`support/tickets/${id}`),
  create: (input: { subject: string; category: TicketCategory; body: string }) =>
    api<SupportTicketDetail>("support/tickets", { method: "POST", body: input }),
  reply: (id: number, body: string) => api<SupportMessage>(`support/tickets/${id}/messages`, { method: "POST", body: { body } }),
  setStatus: (id: number, status: TicketStatus) =>
    api<SupportTicket>(`support/tickets/${id}`, { method: "PATCH", body: { status } }),
};
