import ComingSoonPanel from "@/components/dashboard/ComingSoonPanel";
import PageHeader from "@/components/dashboard/PageHeader";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "All Donation Requests",
};

/**
 * Admin + volunteer route guard is live in Phase 4. Donors who open this URL
 * are redirected to /unauthorized. The table and status actions arrive in
 * Phase 7 (management).
 */
export default async function AllDonationRequestsPage() {
  const user = await requireUser({
    roles: ["admin", "volunteer"],
    next: "/dashboard/all-blood-donation-request",
  });

  const isAdmin = user.role === "admin";

  return (
    <>
      <PageHeader
        eyebrow="Donation requests"
        title="All donation requests"
        description={
          isAdmin
            ? "Every request on RoktoSetu. As an admin you can manage any request, just like its owner."
            : "Every request on RoktoSetu. As a volunteer you can update the status of in-progress requests."
        }
      />
      <ComingSoonPanel
        phase="Phase 7"
        title="The full request table arrives in Phase 7"
        links={[{ href: "/dashboard", label: "Back to dashboard", primary: true }]}
      >
        <p>
          In Phase 7 this page lists every request with status filters and
          pagination.{" "}
          {isAdmin
            ? "Admins can edit, delete and change the status of any request."
            : "Volunteers can see all requests and change the status of in-progress ones to done or canceled. Editing and deleting stay with the owner or an admin."}
        </p>
      </ComingSoonPanel>
    </>
  );
}
