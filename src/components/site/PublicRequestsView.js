"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiMapPin,
  FiRefreshCw,
} from "react-icons/fi";
import { api } from "@/lib/api";
import { formatDateOnly, formatTime } from "@/lib/format";
import BloodBadge from "./BloodBadge";

const LOADING_VIEW = { status: "loading", items: [], total: 0, page: 1, totalPages: 0, error: "" };

export default function PublicRequestsView() {
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState(null);
  const requestKey = `${page}|${reloadKey}`;
  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const response = await api(`/api/donation-requests/public?page=${page}&limit=10`, { public: true });
        if (cancelled) return;

        const lastPage = Math.max(1, Number(response.totalPages) || 0);
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }

        setResult({
          key: requestKey,
          status: "ready",
          items: Array.isArray(response.data) ? response.data : [],
          total: Number(response.total) || 0,
          page: Number(response.page) || page,
          totalPages: Number(response.totalPages) || 0,
          error: "",
        });
      } catch (error) {
        if (cancelled) return;
        setResult({
          key: requestKey,
          status: "error",
          items: [],
          total: 0,
          page,
          totalPages: 0,
          error: error?.message || "Could not load pending donation requests.",
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [page, requestKey]);

  const view = result?.key === requestKey ? result : { ...LOADING_VIEW, page };

  return (
    <>
      {view.status === "loading" && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-label="Loading pending donation requests" aria-busy="true">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-box border border-base-300 bg-base-100 p-5">
              <div className="h-16 w-16 rounded-full bg-base-200" />
              <div className="mt-5 h-5 w-3/4 rounded bg-base-200" />
              <div className="mt-3 h-4 w-full rounded bg-base-200" />
              <div className="mt-6 h-9 w-full rounded-field bg-base-200" />
            </div>
          ))}
        </div>
      )}

      {view.status === "error" && (
        <div role="alert" className="rounded-box border border-error/25 bg-base-100 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-error/10 text-error">
                <FiAlertCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold text-secondary">We couldn&apos;t load the requests</h2>
                <p className="mt-1 max-w-xl text-sm leading-6 text-base-content/65">{view.error}</p>
              </div>
            </div>
            <button type="button" onClick={refresh} className="btn btn-outline btn-sm shrink-0 gap-2">
              <FiRefreshCw aria-hidden="true" /> Try again
            </button>
          </div>
        </div>
      )}

      {view.status === "ready" && view.items.length === 0 && (
        <div className="rounded-box border border-base-300 bg-base-100 px-6 py-16 text-center">
          <h2 className="font-display text-xl font-bold text-secondary">No pending blood requests</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-base-content/60">
            There are no requests waiting for a donor right now. Please check again later.
          </p>
        </div>
      )}

      {view.status === "ready" && view.items.length > 0 && (
        <>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {view.items.map((request) => (
              <article key={request.id} className="flex min-h-72 flex-col rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-accent">Urgent request</p>
                    <h2 className="mt-1.5 truncate font-display text-xl font-bold text-secondary">{request.recipientName}</h2>
                  </div>
                  <BloodBadge group={request.bloodGroup} size="lg" />
                </div>

                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-start gap-2.5 text-base-content/65">
                    <FiMapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <dd>{request.recipientUpazila}, {request.recipientDistrict}</dd>
                  </div>
                  <div className="flex items-center gap-2.5 text-base-content/65">
                    <FiCalendar className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <dd>{formatDateOnly(request.donationDate)}</dd>
                  </div>
                  <div className="flex items-center gap-2.5 text-base-content/65">
                    <FiClock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <dd>{formatTime(request.donationTime)}</dd>
                  </div>
                </dl>

                <Link href={`/donation-requests/${request.id}`} className="btn btn-primary btn-sm mt-auto w-full gap-2">
                  View request
                </Link>
              </article>
            ))}
          </div>

          {view.totalPages > 1 && (
            <nav aria-label="Pending request pages" className="mt-6 flex items-center justify-between rounded-box border border-base-300 bg-base-100 p-4">
              <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={view.page <= 1} className="btn btn-outline btn-sm gap-1">
                <FiChevronLeft aria-hidden="true" /> Previous
              </button>
              <p className="text-xs text-base-content/55">Page {view.page} of {view.totalPages}</p>
              <button type="button" onClick={() => setPage((current) => Math.min(view.totalPages, current + 1))} disabled={view.page >= view.totalPages} className="btn btn-outline btn-sm gap-1">
                Next <FiChevronRight aria-hidden="true" />
              </button>
            </nav>
          )}
        </>
      )}
    </>
  );
}
