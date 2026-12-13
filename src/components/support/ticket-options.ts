import type { TicketCategory, TicketStatus } from "@/lib/types";

export const TICKET_CATEGORIES: { value: TicketCategory; label: string }[] = [
  { value: "billing", label: "Billing and payments" },
  { value: "account", label: "Account and sign-in" },
  { value: "bug", label: "Something isn't working" },
  { value: "feature", label: "Feature idea" },
  { value: "other", label: "Something else" },
];

export const TICKET_STATUS_FILTERS: { value: "active" | TicketStatus; label: string }[] = [
  { value: "active", label: "Open and answered" },
  { value: "open", label: "Waiting for support" },
  { value: "answered", label: "Answered" },
  { value: "closed", label: "Closed" },
];

export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  open: "Waiting for support",
  answered: "Answered",
  closed: "Closed",
};

export const supportKeys = {
  list: (params: object) => ["support", "list", params] as const,
  detail: (id: number) => ["support", "detail", id] as const,
};
