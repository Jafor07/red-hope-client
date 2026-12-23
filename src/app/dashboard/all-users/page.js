import ComingSoonPanel from "@/components/dashboard/ComingSoonPanel";
import PageHeader from "@/components/dashboard/PageHeader";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "All Users",
};

/**
 * Admin-only route guard is live in Phase 4. Donors and volunteers who open
 * this URL are redirected to /unauthorized. The user table and role/status
 * actions arrive in Phase 7 (management).
 */
export default async function AllUsersPage() {
  await requireUser({
    roles: ["admin"],
    next: "/dashboard/all-users",
  });

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="All users"
        description="Manage accounts: block or unblock users and promote donors to volunteer or admin."
      />
      <ComingSoonPanel
        phase="Phase 7"
        title="User management arrives in Phase 7"
        links={[{ href: "/dashboard", label: "Back to dashboard", primary: true }]}
      >
        <p>
          In Phase 7 this page lists every user with avatar, email, name, role
          and status, plus an active/blocked filter, pagination and actions to
          block, unblock, make volunteer or make admin. An admin can never block
          themselves or change their own role.
        </p>
      </ComingSoonPanel>
    </>
  );
}
