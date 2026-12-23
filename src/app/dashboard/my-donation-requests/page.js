import Link from "next/link";
import { FiPlus } from "react-icons/fi";
import MyRequestsView from "@/components/dashboard/MyRequestsView";
import PageHeader from "@/components/dashboard/PageHeader";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "My Donation Requests",
};

/**
 * My Donation Requests (every logged-in role): the requests posted by this
 * account, with a status filter, pagination, and Done / Cancel / Edit /
 * Delete / View actions. Blocked accounts can still manage the requests they
 * posted earlier, but the create button is hidden for them.
 */
export default async function MyDonationRequestsPage() {
  const user = await requireUser({ next: "/dashboard/my-donation-requests" });
  const canCreate = user.status === "active";

  return (
    <>
      <PageHeader
        eyebrow="Donation requests"
        title="My donation requests"
        description="Track every request you have posted. Filter by status, then edit, delete or view a request, or mark an in-progress one as done or canceled."
        actions={
          canCreate ? (
            <Link
              href="/dashboard/create-donation-request"
              className="btn btn-primary btn-sm gap-2"
            >
              <FiPlus aria-hidden="true" />
              Create donation request
            </Link>
          ) : null
        }
      />
      <MyRequestsView canCreate={canCreate} />
    </>
  );
}
