import "server-only";

/** Django API root, e.g. http://127.0.0.1:8000/api/v1 */
export const API_ROOT = `${(process.env.BACKEND_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "")}/api/v1`;

const IS_PRODUCTION = process.env.NODE_ENV === "production";

/**
 * Session cookies are Secure in production builds. Set COOKIE_SECURE=false to
 * run a production build over plain http (for example on a LAN address).
 */
export const COOKIE_SECURE = process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === "true" : IS_PRODUCTION;
