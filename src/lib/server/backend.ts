import "server-only";

import { NextResponse } from "next/server";
import { API_ROOT } from "./config";

export interface BackendResult<T = unknown> {
  status: number;
  ok: boolean;
  data: T;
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
      data = { detail: text.slice(0, 300) };
    }
  }
  return { status: res.status, ok: res.ok, data: data as T };
}

export function backendUnavailable() {
  return NextResponse.json(
    { detail: "The server could not be reached. Is the backend running?" },
    { status: 502 },
  );
}
