"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { FiHeart, FiX } from "react-icons/fi";
import { api } from "@/lib/api";
import ConfirmDialog from "@/components/dashboard/ConfirmDialog";

export default function DonateDialog({ requestId, user, status, requesterId }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const canDonate = status === "pending" && user.status === "active" && requesterId !== user.id;

  async function handleConfirm() {
    if (busy) return;
    setBusy(true);
    setError("");

    try {
      await api(`/api/donation-requests/${requestId}/donate`, { method: "PATCH" });
      toast.success("Donation request accepted.");
      setOpen(false);
      router.refresh();
    } catch (apiError) {
      const message = apiError?.message || "Could not accept this donation request.";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  if (!canDonate) {
    if (status !== "pending") {
      return (
        <button type="button" disabled className="btn btn-outline btn-sm w-full sm:w-auto">
          This request is no longer pending
        </button>
      );
    }
    if (user.status === "blocked") {
      return (
        <button type="button" disabled className="btn btn-outline btn-sm w-full sm:w-auto">
          Your account is blocked
        </button>
      );
    }
    return (
      <button type="button" disabled className="btn btn-outline btn-sm w-full sm:w-auto">
        You posted this request
      </button>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="btn btn-primary btn-sm gap-2 w-full sm:w-auto">
        <FiHeart aria-hidden="true" /> Donate
      </button>

      {open && (
        <ConfirmDialog
          open={open}
          title="Accept this blood donation request?"
          description={
            error ? (
              error
            ) : (
              <div className="space-y-4">
                <p>Confirming will change this request from pending to in progress. It cannot be taken by a second donor.</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="form-control">
                    <span className="mb-1 text-xs font-semibold text-base-content/55">Donor name</span>
                    <input value={user.name} readOnly className="input input-bordered input-sm bg-base-200" />
                  </label>
                  <label className="form-control">
                    <span className="mb-1 text-xs font-semibold text-base-content/55">Donor email</span>
                    <input value={user.email} readOnly className="input input-bordered input-sm bg-base-200" />
                  </label>
                </div>
              </div>
            )
          }
          confirmLabel="Confirm donation"
          cancelLabel="Keep request open"
          tone="primary"
          busy={busy}
          onConfirm={handleConfirm}
          onCancel={() => {
            if (!busy) {
              setError("");
              setOpen(false);
            }
          }}
        />
      )}
    </>
  );
}
