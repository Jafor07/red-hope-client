import Link from "next/link";
import BrandMark from "@/components/BrandMark";
import LogoutButton from "@/components/auth/LogoutButton";
import { DropIcon } from "@/components/BrandMark";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "Dashboard",
};

const ROLE_LABEL = {
  donor: "Donor",
  volunteer: "Volunteer",
  admin: "Admin",
};

/**
 * Phase 2 session checkpoint. The real dashboard (sidebar, stats, request
 * tables) replaces this placeholder in Phase 4.
 */
export default async function DashboardPage() {
  const user = await requireUser({ next: "/dashboard" });

  return (
    <main className="flex flex-1 flex-col">
      <header className="border-b border-base-300 bg-base-100">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between px-4 py-4 sm:px-6">
          <BrandMark href="/" />
          <LogoutButton />
        </div>
      </header>

      <section className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="rounded-box border border-base-300 bg-base-100 p-6 shadow-sm sm:p-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <DropIcon className="h-8 w-8" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
                Session active
              </p>
              <h1 className="mt-1 font-display text-2xl font-bold text-secondary sm:text-3xl">
                Welcome, {user.name}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="badge badge-secondary">
                  {ROLE_LABEL[user.role] || user.role}
                </span>
                <span
                  className={`badge ${
                    user.status === "active" ? "badge-success" : "badge-error"
                  }`}
                >
                  {user.status === "active" ? "Active" : "Blocked"}
                </span>
                <span className="text-xs text-base-content/55">
                  {user.upazila}, {user.district} · {user.bloodGroup}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-box border border-dashed border-base-300 bg-base-200/60 p-5 text-sm leading-6 text-base-content/70">
            <p className="font-semibold text-secondary">Phase 2 checkpoint</p>
            <p className="mt-1">
              You are logged in, and this private page survived a reload
              because the session is verified on the server. The full dashboard
              with the sidebar, statistics and request tables arrives in Phase 4.
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/" className="btn btn-ghost btn-sm">
              Back to home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
