import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FiArrowLeft,
  FiCalendar,
  FiClock,
  FiMapPin,
} from "react-icons/fi";
import RequestStatusBadge from "@/components/dashboard/RequestStatusBadge";
import BloodBadge from "@/components/site/BloodBadge";
import { formatDateOnly, formatTime } from "@/lib/format";
import { getRequestDoc } from "@/lib/requests";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "Donation Request Details",
};

/**
 * Donation request details (private: logged in only).
 *
 * The route and its login guard are live in Phase 5 so the "View" buttons in
 * the request tables open a real page. The full details, donor information
 * and the Donate modal arrive in Phase 6.
 */
export default async function DonationRequestDetailsPage({ params }) {
  const { id } = await params;
  const next = `/donation-requests/${id}`;
  const user = await requireUser({ next });

  const doc = await getRequestDoc(id);
  if (!doc) notFound();

  return (
    <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
        Donation request
      </p>
      <h1 className="mt-1.5 font-display text-3xl font-bold text-secondary sm:text-4xl">
        Blood request for {doc.recipientName}
      </h1>

      <div className="mt-6 rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <RequestStatusBadge status={doc.status} />
              <span className="text-xs text-base-content/55">
                Posted by {doc.requesterName}
              </span>
            </div>
            <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45">
                  Recipient
                </dt>
                <dd className="mt-0.5 font-semibold text-secondary">
                  {doc.recipientName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45">
                  Hospital
                </dt>
                <dd className="mt-0.5 font-semibold text-secondary">
                  {doc.hospitalName}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45">
                  <FiMapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                  Location
                </dt>
                <dd className="mt-0.5 font-medium text-secondary">
                  {doc.recipientUpazila}, {doc.recipientDistrict}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45">
                  <FiCalendar className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
                  Date &amp; time
                </dt>
                <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium text-secondary">
                  {formatDateOnly(doc.donationDate)}
                  <FiClock className="h-3.5 w-3.5 text-base-content/45" aria-hidden="true" />
                  {formatTime(doc.donationTime)}
                </dd>
              </div>
            </dl>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <BloodBadge group={doc.bloodGroup} size="xl" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/50">
              Blood group
            </span>
          </div>
        </div>

        <div className="mt-6 rounded-box border border-dashed border-base-300 bg-base-200/50 p-4 sm:p-5">
          <span className="badge badge-accent badge-outline badge-sm font-semibold">
            Phase 6
          </span>
          <h2 className="mt-2 font-display text-xl font-bold text-secondary">
            Full details and the Donate button arrive in Phase 6
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-base-content/65">
            You are logged in as {user.name}, so this private link works. In
            Phase 6 this page shows the full request description, address and
            donor information, plus the Donate button with its confirmation
            modal.
          </p>
          <Link
            href="/dashboard/my-donation-requests"
            className="btn btn-primary btn-sm mt-4 gap-2"
          >
            <FiArrowLeft aria-hidden="true" />
            Back to my donation requests
          </Link>
        </div>
      </div>
    </section>
  );
}
