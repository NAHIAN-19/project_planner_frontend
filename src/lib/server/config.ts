import "server-only";

/** Django API root, e.g. http://127.0.0.1:8000/api/v1 */
export const API_ROOT = `${(process.env.BACKEND_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "")}/api/v1`;

export const IS_PRODUCTION = process.env.NODE_ENV === "production";
