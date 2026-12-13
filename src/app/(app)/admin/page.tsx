import type { Metadata } from "next";
import { AdminView } from "./admin-view";

export const metadata: Metadata = { title: "Admin" };

const TABS = ["overview", "users", "projects", "payments", "support"] as const;

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const { tab } = await searchParams;
  const initial = TABS.find((t) => t === tab) ?? "overview";
  return <AdminView initialTab={initial} />;
}
