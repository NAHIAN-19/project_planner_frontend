import "server-only";
import { unwrap } from "../envelope";
import { clientHeaders } from "./backend";

import type { NextRequest, NextResponse } from "next/server";
import type { SessionUser } from "@/lib/types";
import { API_ROOT, COOKIE_SECURE } from "./config";

/**
 * Tokens live in httpOnly cookies set by our route handlers, so client-side
 * JavaScript never sees the JWTs. The browser talks to /api/* on this app,
 * and the route handlers attach the access token when calling Django.
 */
export const COOKIE = {
  access: "pp_access",
  refresh: "pp_refresh",
  user: "pp_user",
  reset: "pp_reset",
} as const;

const ONE_DAY = 60 * 60 * 24;

const baseCookie = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: COOKIE_SECURE,
  path: "/",
};

export interface TokenPair {
  access: string;
  refresh?: string;
}

/** Seconds until the JWT expires (negative when expired). */
function secondsUntilExpiry(token: string): number {
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return Number(payload.exp) - Date.now() / 1000;
  } catch {
    return -1;
  }
}

export function setSession(response: NextResponse, tokens: TokenPair, user?: SessionUser) {
  response.cookies.set(COOKIE.access, tokens.access, {
    ...baseCookie,
    maxAge: Math.max(60, Math.floor(secondsUntilExpiry(tokens.access))),
  });
  if (tokens.refresh) {
    response.cookies.set(COOKIE.refresh, tokens.refresh, { ...baseCookie, maxAge: ONE_DAY });
  }
  if (user) {
    response.cookies.set(COOKIE.user, JSON.stringify(user), { ...baseCookie, maxAge: ONE_DAY });
  }
}

export function clearSession(response: NextResponse) {
  for (const name of [COOKIE.access, COOKIE.refresh, COOKIE.user]) {
    response.cookies.delete(name);
  }
}

export function readUser(request: NextRequest): SessionUser | null {
  const raw = request.cookies.get(COOKIE.user)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

async function refreshAccessToken(refresh: string, request: NextRequest): Promise<TokenPair | null> {
  const res = await fetch(`${API_ROOT}/users/token/refresh/`, {
    method: "POST",
    // The browser's details let Django show when and where this device was last used.
    headers: { "Content-Type": "application/json", ...clientHeaders(request) },
    body: JSON.stringify({ refresh }),
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = unwrap<TokenPair>(await res.json());
  return { access: data.access, refresh: data.refresh };
}

export interface AccessResult {
  /** A usable access token, or null when the user is signed out. */
  token: string | null;
  /** Set when a refresh happened, so the caller can persist it on its response. */
  refreshed: TokenPair | null;
  /** True when a refresh token existed but was rejected. */
  expired: boolean;
}

/** Returns an access token, refreshing it first when it is missing or about to expire. */
export async function getAccessToken(request: NextRequest, forceRefresh = false): Promise<AccessResult> {
  const access = request.cookies.get(COOKIE.access)?.value;
  if (access && !forceRefresh && secondsUntilExpiry(access) > 30) {
    return { token: access, refreshed: null, expired: false };
  }
  const refresh = request.cookies.get(COOKIE.refresh)?.value;
  if (!refresh) return { token: null, refreshed: null, expired: Boolean(access) };
  const refreshed = await refreshAccessToken(refresh, request);
  if (!refreshed) return { token: null, refreshed: null, expired: true };
  return { token: refreshed.access, refreshed, expired: false };
}

export function setResetToken(response: NextResponse, token: string) {
  response.cookies.set(COOKIE.reset, token, { ...baseCookie, maxAge: 60 * 15 });
}
