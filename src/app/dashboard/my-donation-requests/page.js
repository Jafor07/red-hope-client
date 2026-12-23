import ComingSoonPanel from "@/components/dashboard/ComingSoonPanel";
import PageHeader from "@/components/dashboard/PageHeader";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "My Donation Requests",
};

/**
 * Route guard is live in Phase 4. The request table (status filter,
 * pagination, edit, delete, view) arrives in Phase 5.
 */
export default async function MyDonationRequestsPage() {
  await requireUser({ next: "/dashboard/my-donation-requests" });

  return (
    <>
      <PageHeader
        eyebrow="Donation requests"
        title="My donation requests"
        description="Every request you have posted, with status filters, pagination and quick actions."
      />
      <ComingSoonPanel
        phase="Phase 5"
        title="Your request table is next on the build plan"
        links={[{ href: "/dashboard", label: "Back to dashboard", primary: true }]}
      >
        <p>
          This page arrives in Phase 5 (donation requests). You will be able to
          see the requests you posted in a table, filter them by status, and
          edit, delete or view each one.
        </p>
      </ComingSoonPanel>
    </>
  );
}
