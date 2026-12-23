import Link from "next/link";
import { notFound } from "next/navigation";
import {
  FiArrowLeft,
  FiCalendar,
  FiClock,
  FiMail,
  FiMapPin,
  FiPhone,
  FiUser,
} from "react-icons/fi";
import DonateDialog from "@/components/site/DonateDialog";
import RequestStatusBadge from "@/components/dashboard/RequestStatusBadge";
import BloodBadge from "@/components/site/BloodBadge";
import { formatDateOnly, formatTime } from "@/lib/format";
import { getRequestDoc } from "@/lib/requests";
import { requireUser } from "@/lib/session";

export const metadata = {
  title: "Donation Request Details",
};

export default async function DonationRequestDetailsPage({ params }) {
  const { id } = await params;
  const next = `/donation-requests/${id}`;
  const user = await requireUser({ next });

  const doc = await getRequestDoc(id);
  if (!doc) notFound();

  const canViewDonor = doc.status === "inprogress";

  return (
    <main className="flex-1">
      <section className="bg-secondary text-white">
        <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Link href="/donation-requests" className="inline-flex items-center gap-2 text-sm font-semibold text-white/70 transition hover:text-white">
            <FiArrowLeft aria-hidden="true" /> All pending requests
          </Link>
          <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">Blood request</p>
              <h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">{doc.recipientName}</h1>
            </div>
            <BloodBadge group={doc.bloodGroup} size="xl" tone="light" />
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <RequestStatusBadge status={doc.status} />
              <p className="text-xs text-base-content/55">Request reference: {id.slice(-8).toUpperCase()}</p>
            </div>

            <dl className="mt-6 grid gap-x-6 gap-y-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45">Requester name</dt>
                <dd className="mt-1 font-medium text-secondary">{doc.requesterName}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45">Requester email</dt>
                <dd className="mt-1 break-all font-medium text-secondary">{doc.requesterEmail}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45">Recipient</dt>
                <dd className="mt-1 font-semibold text-secondary">{doc.recipientName}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45">Hospital</dt>
                <dd className="mt-1 font-semibold text-secondary">{doc.hospitalName}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45"><FiMapPin aria-hidden="true" /> Location</dt>
                <dd className="mt-1 font-medium text-secondary">{doc.recipientUpazila}, {doc.recipientDistrict}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45">Full address</dt>
                <dd className="mt-1 font-medium text-secondary">{doc.address}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45"><FiCalendar aria-hidden="true" /> Donation date</dt>
                <dd className="mt-1 font-medium text-secondary">{formatDateOnly(doc.donationDate)}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-base-content/45"><FiClock aria-hidden="true" /> Donation time</dt>
                <dd className="mt-1 font-medium text-secondary">{formatTime(doc.donationTime)}</dd>
              </div>
            </dl>

            <div className="mt-6 border-t border-base-300 pt-5">
              <h2 className="font-display text-base font-bold text-secondary">Why blood is needed</h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-base-content/70">{doc.message}</p>
            </div>

            {canViewDonor && (
              <div className="mt-6 rounded-box border border-blue-200 bg-blue-50 p-4">
                <h2 className="font-display text-sm font-bold text-secondary">Assigned donor</h2>
                <div className="mt-2 flex flex-col gap-1 text-sm text-base-content/70">
                  <p className="inline-flex items-center gap-2"><FiUser aria-hidden="true" /> {doc.donorName || "Donor"}</p>
                  {doc.donorEmail && <p className="inline-flex items-center gap-2"><FiMail aria-hidden="true" /> {doc.donorEmail}</p>}
                </div>
              </div>
            )}
          </div>

          <aside className="h-fit rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
            <h2 className="font-display text-lg font-bold text-secondary">Ready to help?</h2>
            <p className="mt-2 text-sm leading-6 text-base-content/65">Only one active donor can accept this request. Confirming it changes its status from pending to in progress.</p>

            <div className="mt-5 rounded-box bg-base-200/70 p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-base-content/45">Signed in as</p>
              <p className="mt-1 font-semibold text-secondary">{user.name}</p>
              <p className="mt-0.5 break-all text-xs text-base-content/55">{user.email}</p>
            </div>

            <div className="mt-5">
              <DonateDialog
                requestId={id}
                user={{ id: user.id, name: user.name, email: user.email, status: user.status }}
                status={doc.status}
                requesterId={doc.requesterId}
              />
            </div>

            <div className="mt-5 flex items-start gap-2 rounded-box border border-warning/30 bg-warning/5 p-3 text-xs leading-5 text-base-content/65">
              <FiPhone className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
              For a medical emergency, call 999 or go to the nearest hospital.
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
