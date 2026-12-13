/**
 * Every Django response uses one envelope (see core/api.py in the backend):
 *   { success, message, data, errors, meta: { pagination } }
 * These helpers unwrap it once, so services and components work with plain data.
 * Shared by the browser client and the server route handlers.
 */
import type { Paginated } from "./types";

export interface FieldErrors {
  [field: string]: string[] | string | FieldErrors;
}

export interface Pagination {
  count: number;
  page: number;
  page_size: number | null;
  pages: number | null;
  next: string | null;
  previous: string | null;
}

export interface ApiEnvelope<T = unknown> {
  success: boolean;
  message: string | null;
  data: T;
  errors: FieldErrors | null;
  meta: { pagination?: Pagination } | null;
}

const KEYS = ["success", "message", "data", "errors", "meta"] as const;

export function isEnvelope(value: unknown): value is ApiEnvelope {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return typeof record.success === "boolean" && Object.keys(record).every((key) => (KEYS as readonly string[]).includes(key));
}

/** The payload of a successful response. Paged lists come back as {count, next, previous, results}. */
export function unwrap<T>(value: unknown): T {
  if (!isEnvelope(value)) return value as T;
  const pagination = value.meta?.pagination;
  if (pagination) {
    const page: Paginated<unknown> = {
      count: pagination.count,
      next: pagination.next,
      previous: pagination.previous,
      results: (value.data as unknown[]) ?? [],
    };
    return page as T;
  }
  return value.data as T;
}

export function envelopeMessage(value: unknown): string | null {
  return isEnvelope(value) && value.message ? value.message : null;
}

/** Field errors as `{ field: "first message" }`, for showing beside form inputs. */
export function fieldErrors(value: unknown): Record<string, string> {
  if (!isEnvelope(value) || !value.errors) return {};
  const out: Record<string, string> = {};
  const first = (item: unknown): string | null => {
    if (typeof item === "string") return item;
    if (Array.isArray(item)) return item.map(first).find(Boolean) ?? null;
    if (item && typeof item === "object") return Object.values(item).map(first).find(Boolean) ?? null;
    return null;
  };
  for (const [field, item] of Object.entries(value.errors)) {
    const text = first(item);
    if (text) out[field] = text;
  }
  return out;
}

export function failure(message: string, errors: FieldErrors | null = null): ApiEnvelope<null> {
  return { success: false, message, data: null, errors, meta: null };
}

export function success<T>(data: T, message: string | null = null): ApiEnvelope<T> {
  return { success: true, message, data, errors: null, meta: null };
}
