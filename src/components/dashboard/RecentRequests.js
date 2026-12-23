"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiAlertCircle, FiArrowRight, FiRefreshCw } from "react-icons/fi";
import { api } from "@/lib/api";
import RequestListSkeleton from "./RequestListSkeleton";
import RequestTable from "./RequestTable";

const RECENT_LIMIT = 3;

const LOADING_STATE = { status: "loading", requests: [], error: "" };

/**
 * Donor dashboard home section: the donor's three most recent requests with
 * the same actions as the full table, plus a "View my all request" button.
 *
 * - While loading: table-shaped skeleton.
 * - On error: clear message + Try again.
 * - When the donor has no requests yet: the whole section is hidden, as the
 *   assignment asks.
 */
export default function RecentRequests() {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState(LOADING_STATE);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const result = await api(
          `/api/donation-requests/mine?limit=${RECENT_LIMIT}`,
        );
        if (cancelled) return;
        setState({
          status: "ready",
          requests: Array.isArray(result.data) ? result.data : [],
          error: "",
        });
      } catch (error) {
        if (cancelled) return;
        setState({
          status: "error",
          requests: [],
          error:
            error?.message ||
            "Could not load your recent donation requests. Please try again.",
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  // Retry after an error: back to the skeleton, then fetch again.
  function retry() {
    setState(LOADING_STATE);
    setReloadKey((key) => key + 1);
  }

  // After Done / Cancel / Delete: fetch the fresh list in the background.
  function refreshInBackground() {
    setReloadKey((key) => key + 1);
  }

  // No requests yet: keep the section hidden entirely.
  if (state.status === "ready" && state.requests.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="recent-requests-title"
      className="rounded-box border border-base-300 bg-base-100 shadow-sm"
    >
      <div className="border-b border-base-300 px-5 pb-4 pt-5 sm:px-6">
        <h2
          id="recent-requests-title"
          className="font-display text-lg font-bold text-secondary"
        >
          Recent donation requests
        </h2>
        <p className="mt-0.5 text-sm text-base-content/60">
          Your latest {RECENT_LIMIT} requests, newest first.
        </p>
      </div>

      {state.status === "loading" && (
        <RequestListSkeleton
          rows={RECENT_LIMIT}
          label="Loading your recent donation requests"
        />
      )}

      {state.status === "error" && (
        <div
          role="alert"
          className="m-4 flex flex-col gap-3 rounded-box border border-error/30 bg-error/5 p-4 sm:m-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="flex items-start gap-2.5 text-sm leading-6 text-secondary">
            <FiAlertCircle
              className="mt-1 h-4 w-4 shrink-0 text-error"
              aria-hidden="true"
            />
            <span>{state.error}</span>
          </p>
          <button
            type="button"
            onClick={retry}
            className="btn btn-outline btn-sm shrink-0 gap-2"
          >
            <FiRefreshCw aria-hidden="true" />
            Try again
          </button>
        </div>
      )}

      {state.status === "ready" && state.requests.length > 0 && (
        <>
          <RequestTable
            requests={state.requests}
            onChanged={refreshInBackground}
            caption="Your three most recent donation requests"
          />
          <div className="border-t border-base-300 px-5 py-4 sm:px-6">
            <Link
              href="/dashboard/my-donation-requests"
              className="btn btn-outline btn-sm gap-2"
            >
              View my all request
              <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
        </>
      )}
    </section>
  );
}
