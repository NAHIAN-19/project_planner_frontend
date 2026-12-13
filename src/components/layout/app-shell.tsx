"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Spinner } from "@/components/ui/spinner";
import { useLiveNotifications } from "@/hooks/use-live-notifications";
import type { LiveNotification } from "@/lib/types";
import { AppSidebar } from "./app-sidebar";
import { CommandMenu } from "./command-menu";
import { NotificationsPopover } from "./notifications-popover";

export function AppShell({ children, defaultOpen }: { children: React.ReactNode; defaultOpen: boolean }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const onLive = useCallback(
    (n: LiveNotification) => {
      // Only same-site paths become a View button.
      const url = n.url && n.url.startsWith("/") && !n.url.startsWith("//") ? n.url : null;
      toast(n.title, { description: n.body, action: url ? { label: "View", onClick: () => router.push(url) } : undefined });
    },
    [router],
  );
  useLiveNotifications(!!user, onLive);

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center text-muted-foreground">
        <Spinner className="size-5" />
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />
      <SidebarInset>
        <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 rounded-t-xl border-b bg-background/80 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-1 data-[orientation=vertical]:h-4" />
          <div className="ml-auto flex items-center gap-1.5">
            <CommandMenu />
            <NotificationsPopover />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
