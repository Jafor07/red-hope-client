import AllRequestsView from "@/components/dashboard/AllRequestsView";
import PageHeader from "@/components/dashboard/PageHeader";
import { requireUser } from "@/lib/session";

export const metadata = { title: "All Donation Requests" };

export default async function AllDonationRequestsPage() {
  const user = await requireUser({
    roles: ["admin", "volunteer"],
    next: "/dashboard/all-blood-donation-request",
  });

  return (
    <>
      <PageHeader
        eyebrow="Donation requests"
        title="All donation requests"
        description={user.role === "admin" ? "Review every request and manage status, edits and deletion as an administrator." : "Review every request and move in-progress requests to done or canceled."}
      />
      <AllRequestsView role={user.role} />
    </>
  );
}
