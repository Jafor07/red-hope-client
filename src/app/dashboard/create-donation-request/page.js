import Link from "next/link";
import { redirect } from "next/navigation";
import ComingSoonPanel from "@/components/dashboard/ComingSoonPanel";
import PageHeader from "@/components/dashboard/PageHeader";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "Create Donation Request",
};

/**
 * Route guard is live in Phase 4: active accounts only (blocked accounts are
 * sent to /unauthorized). The request form arrives in Phase 5.
 */
export default async function CreateDonationRequestPage() {
  const user = await requireUser({
    next: "/dashboard/create-donation-request",
  });

  if (user.status !== "active") {
    redirect("/unauthorized");
  }

  return (
    <>
      <PageHeader
        eyebrow="Donation requests"
        title="Create donation request"
        description="Ask for blood with recipient, hospital, blood group, date and time details."
      />
      <ComingSoonPanel
        phase="Phase 5"
        title="The request form arrives in Phase 5"
        links={[{ href: "/dashboard", label: "Back to dashboard", primary: true }]}
      >
        <p>
          In Phase 5 this page gets the full form: read-only requester name and
          email, recipient name, district and upazila, hospital, full address,
          blood group, donation date and time, and a message for donors. The
          server will always set the requester from your session and the status
          to <span className="font-semibold text-secondary">pending</span>.
        </p>
        <p>
          Blocked accounts will not be able to submit a request until an admin
          unblocks them.
        </p>
      </ComingSoonPanel>
    </>
  );
}
