import { api } from "@/lib/api";
import type { Paginated, Payment, Plan, Profile, Subscription } from "@/lib/types";

export interface ProfileUpdate {
  first_name?: string;
  last_name?: string;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  phone_number?: string | null;
  date_of_birth?: string | null;
  pending_email?: string;
}

interface ProfileUpdateResponse {
  message: string;
  profile: Profile;
  email_status: "verified" | "pending_verification";
  email_change?: string;
}

export const profileService = {
  get: () => api<Profile>("users/profile"),
  update: (input: ProfileUpdate) => api<ProfileUpdateResponse>("users/profile", { method: "PATCH", body: input }),
  uploadPicture: (file: File) => {
    const form = new FormData();
    form.append("profile_picture", file);
    return api<ProfileUpdateResponse>("users/profile", { method: "PATCH", body: form });
  },
};

export const billingService = {
  plans: () => api<Paginated<Plan>>("subscriptions/plans"),
  current: () => api<Subscription>("subscriptions/me"),
  payments: () => api<Paginated<Payment>>("subscriptions/payments"),
  /** Returns a Stripe Checkout URL; the browser is sent there to pay. */
  upgrade: (planId: number) =>
    api<{ checkout_url: string }>("subscriptions/upgrade", { method: "POST", body: { plan_id: planId } }),
  cancel: () => api<{ message: string }>("subscriptions/cancel", { method: "POST" }),
};
