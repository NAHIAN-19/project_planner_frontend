import { cookies } from "next/headers";
import { AppShell } from "@/components/layout/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Restores the sidebar's open/collapsed state that the sidebar saves in a cookie.
  const defaultOpen = (await cookies()).get("sidebar_state")?.value !== "false";
  return <AppShell defaultOpen={defaultOpen}>{children}</AppShell>;
}
