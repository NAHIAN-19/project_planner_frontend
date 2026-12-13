import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TicketThread } from "./ticket-thread";

export const metadata: Metadata = { title: "Support request" };

export default async function TicketPage({ params }: PageProps<"/support/[id]">) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();
  return <TicketThread id={id} />;
}
