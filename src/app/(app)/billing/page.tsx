import type { Metadata } from "next";
import { BillingView } from "./billing-view";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage({ searchParams }: PageProps<"/billing">) {
  const { checkout } = await searchParams;
  const result = checkout === "success" || checkout === "cancelled" ? checkout : null;
  return <BillingView checkout={result} />;
}
