"use client";

import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { UNAUTHORIZED_EVENT } from "@/lib/api";
import type { SessionUser } from "@/lib/types";
import { authService } from "@/services/auth";

interface AuthContextValue {
  user: SessionUser | null;
  loading: boolean;
  setUser: (user: SessionUser | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/** Tabs of this app tell each other about sign-in and sign-out. */
const CHANNEL = "pp-auth";
type AuthMessage = { type: "signed-in" } | { type: "signed-out" };

function broadcast(message: AuthMessage) {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage(message);
  channel.close();
}

/**
 * The server reads the session cookie and passes the user in, so the app knows
 * who is signed in on first paint without asking the server again. Expired
 * tokens are refreshed by the proxy on the first real request; a 401 there
 * signs the user out here.
 */
export function AuthProvider({ children, initialUser }: { children: React.ReactNode; initialUser: SessionUser | null }) {
  const [user, setUserState] = useState<SessionUser | null>(initialUser);
  const loading = false;
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  const setUser = useCallback((next: SessionUser | null) => {
    setUserState(next);
    if (next) broadcast({ type: "signed-in" });
  }, []);

  const signOutLocally = useCallback(() => {
    setUserState(null);
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (event: MessageEvent<AuthMessage>) => {
      if (event.data.type === "signed-out") {
        signOutLocally();
        router.replace("/login");
      } else {
        // Another tab signed in: pick up the new session cookie.
        authService
          .session()
          .then((res) => setUserState(res.user))
          .catch(() => undefined);
      }
    };
    return () => channel.close();
  }, [router, signOutLocally]);

  // Any proxied call that comes back 401 means the session is gone.
  useEffect(() => {
    const onUnauthorized = () => {
      signOutLocally();
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    };
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
  }, [router, pathname, signOutLocally]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      signOutLocally();
      broadcast({ type: "signed-out" });
      router.replace("/login");
    }
  }, [router, signOutLocally]);

  const value = useMemo(() => ({ user, loading, setUser, logout }), [user, loading, setUser, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
