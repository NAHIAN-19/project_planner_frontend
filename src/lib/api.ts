/** Browser-side HTTP client. All calls go through this app's /api routes. */
import { envelopeMessage, fieldErrors, unwrap } from "./envelope";

export class ApiError extends Error {
  /** First message per form field, when the server rejected the input. */
  readonly fields: Record<string, string>;

  constructor(
    message: string,
    public status: number,
    public data: unknown,
  ) {
    super(message);
    this.fields = fieldErrors(data);
  }
}

export const UNAUTHORIZED_EVENT = "pp:unauthorized";

type Query = Record<string, string | number | boolean | null | undefined>;

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  query?: Query;
}

interface InternalOptions extends RequestOptions {
  /** Broadcast a 401 so the app can send the user back to the sign-in page. */
  notifyUnauthorized?: boolean;
}

function toQueryString(query?: Query) {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `?${qs}` : "";
}

/** One sentence for an error body: the envelope's message, or older DRF shapes ({detail}, {field: [msg]}). */
export function errorMessage(data: unknown, fallback = "Something went wrong. Please try again."): string {
  if (!data) return fallback;
  const fromEnvelope = envelopeMessage(data);
  if (fromEnvelope) return fromEnvelope;
  if (typeof data === "string") return data;
  if (Array.isArray(data)) return data.map((item) => errorMessage(item, "")).filter(Boolean).join(" ") || fallback;
  if (typeof data !== "object") return fallback;

  const record = data as Record<string, unknown>;
  for (const key of ["detail", "error", "errors", "non_field_errors"]) {
    if (record[key]) return errorMessage(record[key], fallback);
  }
  // Envelopes: {message, data: {error}} or {status, message, data: {errors}}
  if (record.data && typeof record.data === "object") {
    const nested = errorMessage(record.data, "");
    if (nested) return nested;
  }
  const fieldErrors = Object.entries(record)
    .filter(([key]) => !["message", "code", "status", "data"].includes(key))
    .map(([field, value]) => {
      const text = errorMessage(value, "");
      return text ? `${field.replace(/_/g, " ")}: ${text}` : "";
    })
    .filter(Boolean);
  if (fieldErrors.length) return fieldErrors.join(" ");
  return typeof record.message === "string" ? record.message : fallback;
}

async function request<T>(url: string, options: InternalOptions = {}): Promise<T> {
  const { method = "GET", body, query, notifyUnauthorized = false } = options;
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const res = await fetch(`${url}${toQueryString(query)}`, {
    method,
    headers: body === undefined || isForm ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    credentials: "same-origin",
  });

  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    if (res.status === 401 && notifyUnauthorized && typeof window !== "undefined") {
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    throw new ApiError(errorMessage(data, res.status >= 500 ? undefined : "That didn't work. Please check and try again."), res.status, data);
  }
  return unwrap<T>(data);
}

/** Calls Django through the proxy. `path` is relative to /api/v1, e.g. "projects/12". */
export function api<T>(path: string, options?: RequestOptions) {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return request<T>(`/api/proxy/${clean}`, { ...options, notifyUnauthorized: true });
}

/** Calls this app's own auth route handlers (they manage the session cookies). */
export function authApi<T>(path: string, options?: RequestOptions) {
  return request<T>(`/api/auth/${path}`, { method: "POST", ...options });
}

/**
 * Multipart upload through the proxy with progress. fetch can't report upload progress,
 * so this uses XMLHttpRequest; errors come back as the same ApiError as `api`.
 */
export function uploadApi<T>(path: string, form: FormData, onProgress?: (fraction: number) => void): Promise<T> {
  const clean = path.replace(/^\/+|\/+$/g, "");
  return new Promise<T>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `/api/proxy/${clean}`);
    xhr.withCredentials = true;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    };
    xhr.onerror = () => reject(new ApiError("The upload didn't go through. Check your connection and try again.", 0, null));
    xhr.onload = () => {
      let data: unknown = null;
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        data = xhr.responseText;
      }
      if (xhr.status >= 200 && xhr.status < 300) return resolve(unwrap<T>(data));
      if (xhr.status === 401 && typeof window !== "undefined") window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
      reject(new ApiError(errorMessage(data, "That picture couldn't be used. Try another."), xhr.status, data));
    };
    xhr.send(form);
  });
}
