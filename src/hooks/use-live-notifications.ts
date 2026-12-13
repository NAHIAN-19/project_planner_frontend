"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import type { LiveNotification } from "@/lib/types";
import { authService } from "@/services/auth";

const WS_BASE = (process.env.NEXT_PUBLIC_WS_URL ?? "ws://127.0.0.1:8000").replace(/\/$/, "");

/**
 * Connects to Django Channels at ws/notifications/?token=<access> and calls
 * `onMessage` for each pushed notification. Reconnects with backoff and
 * fetches a fresh token each time, since access tokens are short-lived.
 */
export function useLiveNotifications(enabled: boolean, onMessage: (notification: LiveNotification) => void) {
  const queryClient = useQueryClient();
  const handler = useRef(onMessage);

  useEffect(() => {
    handler.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    if (!enabled) return;
    let socket: WebSocket | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    let stopped = false;

    async function connect() {
      try {
        const { token } = await authService.wsToken();
        if (stopped) return;
        socket = new WebSocket(`${WS_BASE}/ws/notifications/?token=${encodeURIComponent(token)}`);
        socket.onopen = () => {
          attempts = 0;
        };
        socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data && "title" in data) {
              handler.current(data as LiveNotification);
              queryClient.invalidateQueries({ queryKey: ["notifications"] });
              // A notification usually means a task or project changed; only an open dashboard refetches.
              queryClient.invalidateQueries({ queryKey: ["dashboard"] });
              // Payment and support updates carry a link to the page they change.
              const url = typeof data.url === "string" ? data.url : "";
              if (url.startsWith("/billing")) queryClient.invalidateQueries({ queryKey: ["billing"] });
              if (url.startsWith("/admin")) queryClient.invalidateQueries({ queryKey: ["admin", "payments"] });
              if (url.startsWith("/support")) queryClient.invalidateQueries({ queryKey: ["support"] });
            }
          } catch {
            // Ignore malformed frames.
          }
        };
        socket.onclose = (event) => {
          // 4001 = unauthorized; stop rather than loop.
          if (!stopped && event.code !== 4001) scheduleReconnect();
        };
      } catch {
        if (!stopped) scheduleReconnect();
      }
    }

    function scheduleReconnect() {
      attempts += 1;
      const delay = Math.min(30_000, 1000 * 2 ** attempts);
      retry = setTimeout(connect, delay);
    }

    connect();
    return () => {
      stopped = true;
      clearTimeout(retry);
      socket?.close();
    };
  }, [enabled, queryClient]);
}
