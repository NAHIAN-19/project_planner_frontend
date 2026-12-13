import "server-only";

import { NextResponse } from "next/server";
import { API_ROOT } from "./config";
import { envelopeMessage, failure, unwrap } from "../envelope";

export interface BackendResult<T = unknown> {
  status: number;
  ok: boolean;
  /** The unwrapped payload when ok; the error envelope otherwise, ready to pass back to the browser. */
  data: T;
  /** The envelope's message, e.g. "Password reset successfully." */
  message: string | null;
}

/** JSON call to a Django endpoint. `path` is relative to /api/v1, e.g. "users/login/". */
export async function callBackend<T = unknown>(
  path: string,
  init: { method?: string; body?: unknown; token?: string | null } = {},
): Promise<BackendResult<T>> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  if (init.token) headers.Authorization = `Bearer ${init.token}`;

  const res = await fetch(`${API_ROOT}/${path}`, {
    method: init.method ?? "POST",
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: "no-store",
  });
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = failure(res.ok ? "Unexpected response from the server." : text.slice(0, 300));
    }
  }
  const message = envelopeMessage(data);
  return { status: res.status, ok: res.ok, data: (res.ok ? unwrap<T>(data) : data) as T, message };
}

export function backendUnavailable() {
  return NextResponse.json(failure("The server could not be reached. Please try again in a moment."), { status: 502 });
}
