import Link from "next/link";
import { FiEdit2, FiFileText, FiPlus, FiUser } from "react-icons/fi";
import { DropIcon } from "@/components/BrandMark";
import RecentRequests from "@/components/dashboard/RecentRequests";
import ManagementOverview from "@/components/dashboard/ManagementOverview";
import BloodBadge from "@/components/site/BloodBadge";
import { ROLE_LABELS } from "@/lib/constants";
import { getDashboardLinks } from "@/lib/dashboardNav";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "Dashboard",
};

const ROLE_INTRO = {
  donor:
    "Post a request when someone needs blood, follow the requests you have made, and keep your donor details up to date.",
  volunteer:
    "Post your own requests and help the community by keeping every request on the board moving to done or canceled.",
  admin:
    "Post and manage requests, step in on any request, and manage user accounts from one place.",
};

/**
 * Dashboard home.
 * - Every role: welcome section with the signed-in user's name and role,
 *   role-based quick links and a snapshot of the account.
 * - Donor: their latest three own requests in a table (the section is hidden
 *   when there are none) with a "View my all request" button.
 * - Admin and volunteer: statistic cards (total donors, total funding, total
 *   requests) and a chart arrive in Phase 7 with the management data.
 */
export default async function DashboardPage() {
  const user = await requireUser({ next: "/dashboard" });
  const roleLabel = ROLE_LABELS[user.role] || user.role;
  const isBlocked = user.status === "blocked";
  const quickLinks = getDashboardLinks(user.role, user.status).filter(
    (item) => item.href !== "/dashboard",
  );

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-box bg-secondary px-6 py-8 text-white sm:px-8 sm:py-10">
        <DropIcon
          className="pointer-events-none absolute -bottom-14 -right-8 h-60 w-60 text-white/[0.05]"
        />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/75">
              <FiUser className="h-3.5 w-3.5" aria-hidden="true" />
              {roleLabel} dashboard
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] ${
                isBlocked ? "bg-error text-white" : "bg-white/10 text-white/75"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isBlocked ? "bg-white" : "bg-emerald-400"
                }`}
                aria-hidden="true"
              />
              {isBlocked ? "Blocked" : "Active"}
            </span>
          </div>

          <h1 className="mt-4 max-w-2xl font-display text-2xl font-bold leading-tight sm:text-3xl lg:text-4xl">
            Welcome back, {user.name}.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70 sm:text-base">
            {ROLE_INTRO[user.role] || ROLE_INTRO.donor}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {!isBlocked && (
              <Link
                href="/dashboard/create-donation-request"
                className="btn btn-primary gap-2"
              >
                <FiPlus aria-hidden="true" />
                Create donation request
              </Link>
            )}
            <Link
              href="/dashboard/my-donation-requests"
              className="btn gap-2 border-white/25 bg-white/5 text-white hover:border-white/40 hover:bg-white/10"
            >
              <FiFileText aria-hidden="true" />
              My donation requests
            </Link>
            <Link
              href="/dashboard/profile"
              className="btn btn-ghost gap-2 text-white hover:bg-white/10"
            >
              <FiEdit2 aria-hidden="true" />
              Edit profile
            </Link>
          </div>
        </div>
      </section>

      {/* Donor dashboard: latest three own requests (hidden when there are none) */}
      {user.role === "donor" && <RecentRequests />}

      {/* Admin/volunteer management overview */}
      {(user.role === "admin" || user.role === "volunteer") && <ManagementOverview />}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        {/* Role-based quick links */}
        <section className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
          <h2 className="font-display text-lg font-bold text-secondary">
            Your workspace
          </h2>
          <p className="mt-1 text-sm text-base-content/60">
            Links available for your {roleLabel.toLowerCase()} account.
          </p>

          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group flex h-full items-start gap-3 rounded-box border border-base-300 bg-base-200/50 p-4 transition hover:border-primary/40 hover:bg-base-100 hover:shadow-sm"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-field bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-secondary transition group-hover:text-primary">
                          {item.label}
                        </span>
                        {item.audience && (
                          <span className="badge badge-secondary badge-xs font-semibold">
                            {item.audience}
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-base-content/60">
                        {item.description}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Account snapshot */}
        <section className="flex flex-col rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-bold text-secondary">
                Profile snapshot
              </h2>
              <p className="mt-1 text-sm text-base-content/60">
                The details on your RoktoSetu account.
              </p>
            </div>
            <BloodBadge group={user.bloodGroup} size="lg" />
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-start justify-between gap-3 border-b border-base-300 pb-3">
              <dt className="shrink-0 text-base-content/55">Name</dt>
              <dd className="text-right font-semibold text-secondary">
                {user.name}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-base-300 pb-3">
              <dt className="shrink-0 text-base-content/55">Email</dt>
              <dd className="min-w-0 break-all text-right font-medium text-secondary">
                {user.email}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-base-300 pb-3">
              <dt className="shrink-0 text-base-content/55">Blood group</dt>
              <dd className="text-right font-semibold text-secondary">
                {user.bloodGroup}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3 border-b border-base-300 pb-3">
              <dt className="shrink-0 text-base-content/55">Location</dt>
              <dd className="text-right font-medium text-secondary">
                {user.upazila}, {user.district}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-3">
              <dt className="shrink-0 text-base-content/55">Role</dt>
              <dd className="text-right">
                <span className="badge badge-secondary badge-sm">
                  {roleLabel}
                </span>
              </dd>
            </div>
          </dl>

          <div className="mt-auto pt-6">
            <Link
              href="/dashboard/profile"
              className="btn btn-outline btn-sm w-full gap-2"
            >
              <FiEdit2 aria-hidden="true" />
              View and edit profile
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
