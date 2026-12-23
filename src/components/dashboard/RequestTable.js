"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { FiCheck, FiEdit2, FiEye, FiTrash2, FiX } from "react-icons/fi";
import BloodBadge from "@/components/site/BloodBadge";
import { api } from "@/lib/api";
import { formatDateOnly, formatTime } from "@/lib/format";
import ConfirmDialog from "./ConfirmDialog";
import RequestStatusBadge from "./RequestStatusBadge";

/**
 * Donation request table shared by the donor dashboard, "My Donation
 * Requests" and (from Phase 7) the admin/volunteer "All Donation Requests".
 *
 * Actions:
 * - Done / Cancel: only while the request is in progress.
 * - Edit: opens /dashboard/donation-requests/[id]/edit.
 * - Delete: asks for confirmation in a modal first.
 * - View: opens the private details page /donation-requests/[id].
 *
 * `allowStatus`, `allowEdit` and `allowDelete` let Phase 7 give volunteers
 * status actions only. The API repeats every permission check on the server.
 */
export default function RequestTable({
  requests,
  onChanged,
  allowStatus = true,
  allowEdit = true,
  allowDelete = true,
  caption = "Donation requests",
}) {
  const [busyId, setBusyId] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function handleStatusChange(row, nextStatus) {
    if (busyId) return;
    setBusyId(row.id);
    try {
      await api(`/api/donation-requests/${row.id}/status`, {
        method: "PATCH",
        body: { status: nextStatus },
      });
      toast.success(
        nextStatus === "done"
          ? "Donation request marked as done"
          : "Donation request canceled",
      );
      onChanged?.();
    } catch (error) {
      toast.error(error?.message || "Could not update the request status.");
      // 404/409 means the row is out of date (deleted or changed elsewhere).
      if (error?.status === 404 || error?.status === 409) onChanged?.();
    } finally {
      setBusyId(null);
    }
  }

  function closeDeleteDialog() {
    if (deleting) return;
    setPendingDelete(null);
  }

  async function confirmDelete() {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    try {
      await api(`/api/donation-requests/${pendingDelete.id}`, {
        method: "DELETE",
      });
      toast.success("Donation request deleted");
      setPendingDelete(null);
      onChanged?.();
    } catch (error) {
      toast.error(error?.message || "Could not delete the donation request.");
      if (error?.status === 404) {
        setPendingDelete(null);
        onChanged?.();
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="table table-sm w-full min-w-[1040px]">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-base-300 text-[11px] uppercase tracking-[0.08em] text-base-content/50">
              <th scope="col" className="font-semibold">
                Recipient
              </th>
              <th scope="col" className="font-semibold">
                Location
              </th>
              <th scope="col" className="font-semibold">
                Date
              </th>
              <th scope="col" className="font-semibold">
                Time
              </th>
              <th scope="col" className="font-semibold">
                Blood group
              </th>
              <th scope="col" className="font-semibold">
                Status
              </th>
              <th scope="col" className="font-semibold">
                Donor
              </th>
              <th scope="col" className="text-right font-semibold">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {requests.map((row) => {
              const inProgress = row.status === "inprogress";
              // The assignment shows donor details (name, email) only while
              // the request is in progress.
              const showDonor =
                inProgress && Boolean(row.donorName || row.donorEmail);
              const anyBusy = busyId !== null || deleting;

              return (
                <tr
                  key={row.id}
                  className="border-base-300 align-top transition-colors hover:bg-base-200/40"
                >
                  <td className="py-3.5">
                    <p className="font-semibold text-secondary">
                      {row.recipientName}
                    </p>
                    {row.hospitalName && (
                      <p className="mt-0.5 max-w-52 text-xs leading-5 text-base-content/55">
                        {row.hospitalName}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5">
                    <p className="text-secondary">{row.recipientUpazila}</p>
                    <p className="text-xs text-base-content/55">
                      {row.recipientDistrict}
                    </p>
                  </td>
                  <td className="whitespace-nowrap py-3.5 text-secondary">
                    {formatDateOnly(row.donationDate)}
                  </td>
                  <td className="whitespace-nowrap py-3.5 text-secondary">
                    {formatTime(row.donationTime)}
                  </td>
                  <td className="py-3.5">
                    <span className="inline-flex items-center gap-2">
                      <BloodBadge group={row.bloodGroup} size="sm" />
                      <span className="font-semibold text-secondary">
                        {row.bloodGroup}
                      </span>
                    </span>
                  </td>
                  <td className="py-3.5">
                    <RequestStatusBadge status={row.status} />
                  </td>
                  <td className="py-3.5">
                    {showDonor ? (
                      <div className="max-w-44">
                        <p className="font-medium text-secondary">
                          {row.donorName || "Donor"}
                        </p>
                        {row.donorEmail && (
                          <p className="break-all text-xs text-base-content/55">
                            {row.donorEmail}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span
                        className="text-base-content/40"
                        title={
                          inProgress
                            ? "No donor yet"
                            : "Donor details show while the request is in progress"
                        }
                      >
                        &mdash;
                      </span>
                    )}
                  </td>
                  <td className="py-3.5">
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {allowStatus && inProgress && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(row, "done")}
                            disabled={anyBusy}
                            title={`Mark ${row.recipientName}'s request as done`}
                            className="btn btn-success btn-xs gap-1"
                          >
                            <FiCheck aria-hidden="true" />
                            Done
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleStatusChange(row, "canceled")
                            }
                            disabled={anyBusy}
                            title={`Cancel ${row.recipientName}'s request`}
                            className="btn btn-outline btn-xs gap-1"
                          >
                            <FiX aria-hidden="true" />
                            Cancel
                          </button>
                        </>
                      )}

                      {allowEdit && (
                        <Link
                          href={`/dashboard/donation-requests/${row.id}/edit`}
                          title={`Edit ${row.recipientName}'s request`}
                          className="btn btn-ghost btn-xs gap-1"
                        >
                          <FiEdit2 aria-hidden="true" />
                          Edit
                        </Link>
                      )}

                      {allowDelete && (
                        <button
                          type="button"
                          onClick={() => setPendingDelete(row)}
                          disabled={anyBusy}
                          title={`Delete ${row.recipientName}'s request`}
                          className="btn btn-ghost btn-xs gap-1 text-error hover:bg-error/10"
                        >
                          <FiTrash2 aria-hidden="true" />
                          Delete
                        </button>
                      )}

                      <Link
                        href={`/donation-requests/${row.id}`}
                        title={`View ${row.recipientName}'s request`}
                        className="btn btn-outline btn-xs gap-1"
                      >
                        <FiEye aria-hidden="true" />
                        View
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this donation request?"
        description={
          pendingDelete ? (
            <>
              This permanently deletes the request for{" "}
              <span className="font-semibold text-secondary">
                {pendingDelete.recipientName}
              </span>{" "}
              ({pendingDelete.bloodGroup}). It can&apos;t be undone.
            </>
          ) : null
        }
        confirmLabel="Delete request"
        cancelLabel="Keep request"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={closeDeleteDialog}
      />
    </>
  );
}
