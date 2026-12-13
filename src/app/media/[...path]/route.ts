import { API_ROOT } from "@/lib/server/config";

const MEDIA_ROOT = `${API_ROOT.replace(/\/api\/v1$/, "")}/media`;
const SAFE_SEGMENT = /^[\w.-]+$/;
const PASS_HEADERS = ["content-type", "content-length", "etag", "last-modified"];

/**
 * Serves uploaded pictures from Django's media folder on this app's origin. Avatar file
 * names carry a content hash, so those are cached for a year; anything else for an hour.
 * (A plain rewrite can't do this: Next drops its own headers on proxied responses.)
 */
export async function GET(_request: Request, ctx: RouteContext<"/media/[...path]">) {
  const { path } = await ctx.params;
  if (!path.length || path.some((segment) => !SAFE_SEGMENT.test(segment) || segment.startsWith("."))) {
    return new Response(null, { status: 404 });
  }
  const upstream = await fetch(`${MEDIA_ROOT}/${path.join("/")}`, { cache: "no-store" }).catch(() => null);
  if (!upstream) return new Response(null, { status: 502 });
  if (!upstream.ok) return new Response(null, { status: upstream.status === 404 ? 404 : 502 });

  const headers = new Headers();
  for (const name of PASS_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  headers.set("Cache-Control", path[0] === "avatars" ? "public, max-age=31536000, immutable" : "public, max-age=3600");
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(upstream.body, { status: 200, headers });
}
