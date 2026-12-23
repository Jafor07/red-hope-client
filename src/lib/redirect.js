export const DEFAULT_AFTER_LOGIN = "/dashboard";

/**
 * Only allow same-site relative paths after login. Anything else (absolute
 * URLs, protocol-relative `//host`, backslashes, control characters, or the
 * auth pages themselves) falls back to the dashboard. Prevents open redirects.
 */
export function getSafeNextPath(next, fallback = DEFAULT_AFTER_LOGIN) {
  if (typeof next !== "string" || next.length === 0 || next.length > 2048) {
    return fallback;
  }
  if (!next.startsWith("/") || next.startsWith("//")) return fallback;
  if (next.includes("\\") || next.includes("://")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(next)) return fallback;

  const pathname = next.split(/[?#]/)[0];
  if (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname.startsWith("/login/") ||
    pathname.startsWith("/register/")
  ) {
    return fallback;
  }

  return next;
}
