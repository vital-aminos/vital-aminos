const BASE = "http://internal.invalid";

/** Returns `value` only if it is a path on this site; anything else becomes "/". */
export function safeRedirectPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  // Parse it the way a browser would, which catches "//host", "/\host" and
  // tab/newline tricks that a plain prefix check misses.
  const url = new URL(value, BASE);
  const path = url.pathname + url.search + url.hash;
  return url.origin === BASE && !path.startsWith("//") ? path : "/";
}
