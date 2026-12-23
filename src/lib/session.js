import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

/**
 * Server-only helpers. Reading the session with `headers()` keeps the user
 * logged in across reloads because the Better Auth cookie is checked on the
 * server for every request.
 */
export async function getSession() {
  try {
    return await auth.api.getSession({ headers: await headers() });
  } catch (error) {
    console.error("RoktoSetu session lookup failed:", error?.message || error);
    return null;
  }
}

export async function getCurrentUser() {
  const session = await getSession();
  return session?.user ?? null;
}

/**
 * Call at the top of every private server page.
 * - No session -> /login?next=<requested path>
 * - Session without an allowed role -> /unauthorized
 */
export async function requireUser({ roles, next = "/dashboard" } = {}) {
  const session = await getSession();

  if (!session) {
    redirect(`/login?next=${encodeURIComponent(next)}`);
  }

  if (roles && !roles.includes(session.user.role)) {
    redirect("/unauthorized");
  }

  return session.user;
}

/** For guest-only pages (/login, /register): send logged-in users away. */
export async function redirectIfLoggedIn(to = "/dashboard") {
  const session = await getSession();
  if (session) {
    redirect(to);
  }
}
