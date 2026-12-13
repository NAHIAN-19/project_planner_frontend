import { NextResponse, type NextRequest } from "next/server";
import { API_ROOT } from "@/lib/server/config";
import { backendUnavailable } from "@/lib/server/backend";
import { clearSession, getAccessToken, setSession } from "@/lib/server/session";
import { failure } from "@/lib/envelope";

/**
 * Forwards /api/proxy/<path> to Django's /api/v1/<path>/ with the user's
 * access token. Endpoints that hand out tokens are served by /api/auth/*
 * instead, so tokens never reach browser JavaScript.
 */
const TOKEN_ENDPOINTS = new Set([
  "users/login",
  "users/token",
  "users/token/refresh",
  "users/otp/verify",
  "users/password/change",
  "users/password/reset/confirm",
]);

const NO_BODY_STATUSES = new Set([204, 205, 304]);

async function forward(request: NextRequest, path: string[]) {
  const joined = path.map(encodeURIComponent).join("/");
  if (path.some((segment) => segment === "." || segment === "..") || TOKEN_ENDPOINTS.has(joined)) {
    return NextResponse.json(failure("Not found."), { status: 404 });
  }

  const url = `${API_ROOT}/${joined}/${request.nextUrl.search}`;
  const hasBody = !["GET", "HEAD"].includes(request.method);
  const body = hasBody ? await request.arrayBuffer() : undefined;

  const send = (token: string | null) => {
    const headers: Record<string, string> = { Accept: "application/json" };
    const contentType = request.headers.get("content-type");
    if (contentType) headers["Content-Type"] = contentType;
    if (token) headers.Authorization = `Bearer ${token}`;
    return fetch(url, { method: request.method, headers, body, cache: "no-store" });
  };

  let auth = await getAccessToken(request);
  let upstream: Response;
  try {
    upstream = await send(auth.token);
    // The access token can be rejected early (e.g. blacklisted); refresh once and retry.
    if (upstream.status === 401 && auth.token) {
      auth = await getAccessToken(request, true);
      if (auth.token) upstream = await send(auth.token);
    }
  } catch {
    return backendUnavailable();
  }

  const payload = NO_BODY_STATUSES.has(upstream.status) ? null : await upstream.arrayBuffer();
  const response = new NextResponse(payload, {
    status: upstream.status,
    headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json" },
  });
  if (auth.refreshed) setSession(response, auth.refreshed);
  if (auth.expired) clearSession(response);
  return response;
}

type Context = RouteContext<"/api/proxy/[...path]">;

async function handler(request: NextRequest, context: Context) {
  const { path } = await context.params;
  return forward(request, path);
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
