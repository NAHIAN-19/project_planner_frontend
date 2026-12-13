"use client";

import { BellIcon, CheckCheckIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAction } from "@/hooks/use-action";
import { useUnreadNotifications } from "@/hooks/use-unread-notifications";
import { timeAgo } from "@/lib/format";
import { notificationsService } from "@/services/notifications";

export function NotificationsPopover() {
  const [open, setOpen] = useState(false);
  const unread = useUnreadNotifications();
  const count = unread.data?.count ?? 0;
  const markAll = useAction(() => notificationsService.markRead(), { invalidate: [["notifications"], ["dashboard"]] });

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={count ? `${count} unread notifications` : "Notifications"} className="relative">
          <BellIcon />
          {count > 0 && (
            <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-destructive ring-2 ring-background animate-in zoom-in-50 duration-200" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(22rem,calc(100vw-1.5rem))] p-0">
        <div className="flex items-center justify-between px-4 py-3">
          <p className="text-sm font-medium">Notifications</p>
          {count > 0 && (
            <Button variant="ghost" size="xs" onClick={() => markAll.mutate()} disabled={markAll.isPending}>
              <CheckCheckIcon /> Mark all read
            </Button>
          )}
        </div>
        <Separator />
        <ScrollArea className="max-h-80">
          {unread.isLoading ? (
            <div className="space-y-3 p-4">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ) : !unread.data?.results.length ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">You&apos;re all caught up.</p>
          ) : (
            <ul className="divide-y">
              {unread.data.results.slice(0, 6).map((n) => (
                <li key={n.id} className="px-4 py-3">
                  <p className="text-sm leading-snug">{n.message}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{timeAgo(n.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
        <Separator />
        <Button variant="ghost" asChild className="w-full rounded-t-none">
          <Link href="/notifications" onClick={() => setOpen(false)}>
            View all
          </Link>
        </Button>
      </PopoverContent>
    </Popover>
  );
}
