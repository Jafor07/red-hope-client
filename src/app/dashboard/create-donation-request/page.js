import Link from "next/link";
import { redirect } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import PageHeader from "@/components/dashboard/PageHeader";
import RequestForm from "@/components/dashboard/RequestForm";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "Create Donation Request",
};

/**
 * Create donation request. Route guard: logged in AND an active account
 * (blocked accounts are sent to /unauthorized). The requester fields are
 * filled from the session on the server; the Express API also rejects
 * blocked users and always sets status to "pending".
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
        description="Ask for blood with the recipient, hospital, blood group, date and time. Every new request starts as pending so donors can respond."
        actions={
          <Link
            href="/dashboard/my-donation-requests"
            className="btn btn-ghost btn-sm gap-2"
          >
            <FiArrowLeft aria-hidden="true" />
            My donation requests
          </Link>
        }
      />
      <div className="mt-6">
        <RequestForm
          mode="create"
          requester={{ name: user.name, email: user.email }}
          cancelHref="/dashboard/my-donation-requests"
          cancelLabel="Cancel"
          redirectTo="/dashboard/my-donation-requests"
        />
      </div>
    </>
  );
}
