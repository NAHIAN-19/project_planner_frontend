"use client";

import { TicketList } from "@/components/support/ticket-list";

/** Every user's requests; replying happens on the request's own page. */
export function AdminSupport() {
  return <TicketList scope="all" />;
}
