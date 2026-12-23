import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { FiArrowLeft, FiInfo } from "react-icons/fi";
import PageHeader from "@/components/dashboard/PageHeader";
import RequestForm from "@/components/dashboard/RequestForm";
import { REQUEST_STATUS_LABELS } from "@/lib/constants";
import { getRequestDoc } from "@/lib/requests";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "Edit Donation Request",
};

/**
 * Edit a donation request. Who must have access: the owner or an admin.
 * The page reads the request on the server to enforce that rule before the
 * form is shown; the Express API repeats it on PATCH and never lets this
 * form change status, requester or donor fields.
 */
export default async function EditDonationRequestPage({ params }) {
  const { id } = await params;
  const next = `/dashboard/donation-requests/${id}/edit`;
  const user = await requireUser({ next });

  const doc = await getRequestDoc(id);
  if (!doc) notFound();

  const isOwner = doc.requesterId === user.id;
  const isAdmin = user.role === "admin";
  if (!isOwner && !isAdmin) redirect("/unauthorized");

  const request = {
    id: doc._id.toString(),
    requesterName: doc.requesterName || "",
    requesterEmail: doc.requesterEmail || "",
    recipientName: doc.recipientName || "",
    recipientDistrict: doc.recipientDistrict || "",
    recipientUpazila: doc.recipientUpazila || "",
    hospitalName: doc.hospitalName || "",
    address: doc.address || "",
    bloodGroup: doc.bloodGroup || "",
    donationDate: doc.donationDate || "",
    donationTime: doc.donationTime || "",
    message: doc.message || "",
  };

  const editingSomeoneElse = !isOwner && isAdmin;
  const backHref = editingSomeoneElse
    ? "/dashboard/all-blood-donation-request"
    : "/dashboard/my-donation-requests";
  const backLabel = editingSomeoneElse
    ? "All donation requests"
    : "My donation requests";
  const statusLabel =
    REQUEST_STATUS_LABELS[doc.status] || doc.status || "pending";

  return (
    <>
      <PageHeader
        eyebrow="Donation requests"
        title="Edit donation request"
        description={
          editingSomeoneElse
            ? `You are editing ${request.requesterName}'s request as an admin. Changes are visible to donors right away.`
            : "Update the request details below. Changes are visible to donors right away."
        }
        actions={
          <Link href={backHref} className="btn btn-ghost btn-sm gap-2">
            <FiArrowLeft aria-hidden="true" />
            {backLabel}
          </Link>
        }
      />

      <div className="mt-6 space-y-4">
        {doc.status && doc.status !== "pending" && (
          <div
            role="note"
            className="flex items-start gap-2.5 rounded-box border border-base-300 bg-base-200/60 px-4 py-3 text-sm leading-6 text-base-content/70"
          >
            <FiInfo
              className="mt-1 h-4 w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <p>
              This request is currently{" "}
              <span className="font-semibold text-secondary">
                {String(statusLabel).toLowerCase()}
              </span>
              . Editing changes the request details only; its status and donor
              information stay the same.
            </p>
          </div>
        )}

        <RequestForm
          mode="edit"
          request={request}
          requester={{
            name: request.requesterName,
            email: request.requesterEmail,
          }}
          cancelHref={backHref}
          cancelLabel="Cancel"
          redirectTo={backHref}
        />
      </div>
    </>
  );
}
