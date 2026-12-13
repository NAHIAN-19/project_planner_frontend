"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { useState } from "react";
import { AuthProvider } from "@/components/auth-provider";
import { ConnectionStatus } from "@/components/connection-status";
import { MotionPreferenceProvider } from "@/components/motion-preference";
import { ServiceWorker } from "@/components/service-worker";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ApiError } from "@/lib/api";
import type { SessionUser } from "@/lib/types";

export function Providers({ children, initialUser }: { children: React.ReactNode; initialUser: SessionUser | null }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            gcTime: 5 * 60_000,
            refetchOnWindowFocus: false,
            // Client errors (403, 404) won't fix themselves on retry.
            retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2,
          },
        },
      }),
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <MotionPreferenceProvider>
          <TooltipProvider delayDuration={300}>
            <AuthProvider initialUser={initialUser}>{children}</AuthProvider>
            <Toaster position="bottom-right" richColors={false} closeButton />
            <ServiceWorker />
            <ConnectionStatus />
          </TooltipProvider>
        </MotionPreferenceProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
