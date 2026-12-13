"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LaptopIcon, LogOutIcon, MonitorSmartphoneIcon, SmartphoneIcon, TabletIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/app/confirm-dialog";
import { DURATION, EASE_OUT } from "@/components/app/motion";
import { SectionCard } from "@/components/app/section-card";
import { ErrorState, ListSkeleton } from "@/components/app/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useAction } from "@/hooks/use-action";
import { timeAgo } from "@/lib/format";
import { sessionQueries } from "@/lib/queries";
import type { UserSessionInfo } from "@/lib/types";
import { describeDevice, type DeviceKind } from "@/lib/user-agent";
import { sessionsService } from "@/services/account";

const ICON: Record<DeviceKind, React.ComponentType<{ className?: string }>> = {
  desktop: LaptopIcon,
  mobile: SmartphoneIcon,
  tablet: TabletIcon,
  unknown: MonitorSmartphoneIcon,
};

/** Every device signed in to this account, with a way to sign each one out. */
export function DevicesCard() {
  const queryClient = useQueryClient();
  const query = useQuery(sessionQueries.list());
  const key = sessionQueries.list().queryKey;

  // The device leaves the list straight away; it comes back only if the request fails.
  const revoke = useAction(sessionsService.revoke, { success: "Device signed out." });
  const revokeOne = (session: UserSessionInfo) => {
    const before = queryClient.getQueryData<UserSessionInfo[]>(key);
    queryClient.setQueryData<UserSessionInfo[]>(key, (list) => list?.filter((s) => s.id !== session.id));
    revoke.mutate(session.id, { onError: () => queryClient.setQueryData(key, before) });
  };
  const revokeOthers = useAction(sessionsService.revokeOthers, {
    success: (res) => (res.revoked ? `Signed out ${res.revoked} other device${res.revoked === 1 ? "" : "s"}.` : "No other devices were signed in."),
    onSuccess: () => queryClient.setQueryData<UserSessionInfo[]>(key, (list) => list?.filter((s) => s.current)),
  });

  const [confirming, setConfirming] = useState(false);
  const sessions = query.data ?? [];
  const others = sessions.filter((s) => !s.current).length;

  return (
    <>
    <ConfirmDialog
      open={confirming}
      onOpenChange={setConfirming}
      title="Sign out all other devices?"
      description={`${others} other device${others === 1 ? "" : "s"} will need to sign in again. This one stays signed in.`}
      confirmLabel="Sign them out"
      loading={revokeOthers.isPending}
      onConfirm={() => revokeOthers.mutate(undefined, { onSettled: () => setConfirming(false) })}
    />
    <SectionCard
      title="Devices"
      description="Where you're signed in. Signing a device out takes effect immediately."
      action={
        others > 0 && (
          <Button variant="outline" size="sm" disabled={revokeOthers.isPending} onClick={() => setConfirming(true)}>
            {revokeOthers.isPending ? <Spinner /> : <LogOutIcon />}
            Sign out others
          </Button>
        )
      }
    >
      {query.isLoading ? (
        <ListSkeleton rows={2} />
      ) : query.error ? (
        <ErrorState error={query.error} />
      ) : (
        <ul className="-my-1 divide-y">
          <AnimatePresence initial={false}>
            {sessions.map((session) => {
              const device = describeDevice(session.user_agent);
              const Icon = ICON[device.kind];
              return (
                <motion.li
                  key={session.id}
                  layout
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: DURATION.base, ease: EASE_OUT }}
                  className="flex items-center gap-3 overflow-hidden py-3"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <Icon className="size-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate text-sm font-medium">
                      {device.label}
                      {session.current && <Badge variant="secondary">This device</Badge>}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {session.current ? "Active now" : `Last active ${timeAgo(session.last_used_at)}`}
                      {session.ip_address && <> · {session.ip_address}</>}
                    </p>
                  </div>
                  {!session.current && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => revokeOne(session)}
                      aria-label={`Sign out ${device.label}`}
                    >
                      Sign out
                    </Button>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </SectionCard>
    </>
  );
}
