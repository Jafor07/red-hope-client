"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FiAlertCircle,
  FiChevronLeft,
  FiChevronRight,
  FiFilePlus,
  FiFileText,
  FiRefreshCw,
} from "react-icons/fi";
import { api } from "@/lib/api";
import {
  REQUEST_LIMITS,
  REQUEST_STATUSES,
  REQUEST_STATUS_LABELS,
} from "@/lib/constants";
import RequestListSkeleton from "./RequestListSkeleton";
import RequestTable from "./RequestTable";

const FILTER_OPTIONS = [
  { value: "all", label: "All statuses" },
  ...REQUEST_STATUSES.map((value) => ({
    value,
    label: REQUEST_STATUS_LABELS[value],
  })),
];

const LOADING_VIEW = {
  status: "loading",
  items: [],
  total: 0,
  totalPages: 0,
  error: "",
};

/**
 * Builds the pagination buttons: all pages when there are seven or fewer,
 * otherwise first/last plus the pages around the current one, with "…"
 * markers for the gaps.
 */
function getPageItems(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }
  const pages = new Set([1, total, current, current - 1, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((page) => pages.add(page));
  if (current >= total - 2) {
    [total - 3, total - 2, total - 1].forEach((page) => pages.add(page));
  }
  const sorted = [...pages]
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);
  const items = [];
  let previous = 0;
  for (const page of sorted) {
    if (page - previous > 1) items.push(`gap-${page}`);
    items.push(page);
    previous = page;
  }
  return items;
}

/**
 * "My Donation Requests": the signed-in user's own requests fetched from
 * GET /api/donation-requests/mine with a status filter, pagination (10 per
 * page), loading skeleton, empty state, error state + retry, and the shared
 * request table with Done / Cancel / Edit / Delete / View actions.
 *
 * The loading state is derived, not set in an effect: the stored result is
 * tagged with the query it answers (`key`), so as soon as the filter, page or
 * reload counter changes, the old result no longer matches and the skeleton
 * shows until the new response arrives.
 */
export default function MyRequestsView({ canCreate = true }) {
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState(null);

  const requestKey = `${filter}|${page}|${reloadKey}`;
  const refresh = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams();
    if (filter !== "all") params.set("status", filter);
    params.set("page", String(page));
    params.set("limit", String(REQUEST_LIMITS.perPage));

    (async () => {
      try {
        const response = await api(
          `/api/donation-requests/mine?${params.toString()}`,
        );
        if (cancelled) return;

        // If deleting rows left this page past the end (for example the last
        // item on page 2 was deleted), jump back to the last page with data.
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
          error:
            error?.message ||
            "Could not load your donation requests. Please try again.",
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [filter, page, requestKey]);

  function handleFilterChange(event) {
    setFilter(event.target.value);
    setPage(1);
  }

  function showAllStatuses() {
    setFilter("all");
    setPage(1);
  }

  const view =
    result && result.key === requestKey
      ? result
      : { ...LOADING_VIEW, page };

  const filterLabel =
    filter === "all"
      ? ""
      : (REQUEST_STATUS_LABELS[filter] || filter).toLowerCase();
  const from =
    view.total === 0 ? 0 : (view.page - 1) * REQUEST_LIMITS.perPage + 1;
  const to = Math.min(view.page * REQUEST_LIMITS.perPage, view.total);
  const pageItems =
    view.status === "ready" ? getPageItems(view.page, view.totalPages) : [];

  return (
    <section className="mt-6 rounded-box border border-base-300 bg-base-100 shadow-sm">
      {/* Filter bar */}
      <div className="flex flex-col gap-3 border-b border-base-300 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-3">
          <label
            htmlFor="request-status-filter"
            className="text-sm font-semibold text-secondary"
          >
            Filter by status
          </label>
          <select
            id="request-status-filter"
            value={filter}
            onChange={handleFilterChange}
            className="select select-sm w-full sm:w-44"
          >
            {FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <p className="text-xs text-base-content/55" aria-live="polite">
          {view.status === "ready" && view.total > 0
            ? `Showing ${from}\u2013${to} of ${view.total} request${
                view.total === 1 ? "" : "s"
              }`
            : view.status === "ready"
              ? "No requests to show"
              : "\u00a0"}
        </p>
      </div>

      {/* Loading skeleton */}
      {view.status === "loading" && (
        <RequestListSkeleton rows={5} label="Loading your donation requests" />
      )}

      {/* Clear error state */}
      {view.status === "error" && (
        <div
          role="alert"
          className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between sm:p-8"
        >
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-error/10 text-error">
              <FiAlertCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-base font-bold text-secondary">
                We couldn&apos;t load your requests
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-6 text-base-content/65">
                {view.error}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={refresh}
            className="btn btn-outline btn-sm shrink-0 gap-2"
          >
            <FiRefreshCw aria-hidden="true" />
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {view.status === "ready" && view.items.length === 0 && (
        <div className="flex flex-col items-center px-6 py-12 text-center sm:py-16">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <FiFileText className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-lg font-bold text-secondary">
            {filter === "all"
              ? "No donation requests yet"
              : `No ${filterLabel} requests`}
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-6 text-base-content/60">
            {filter === "all"
              ? canCreate
                ? "When you post a blood request it will appear here with its status, donor details and quick actions."
                : "Your account is blocked, so you can't create new requests right now. Requests you posted earlier will appear here."
              : "Nothing matches this status filter. Try another status or show all of your requests."}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {filter === "all" ? (
              canCreate && (
                <Link
                  href="/dashboard/create-donation-request"
                  className="btn btn-primary btn-sm gap-2"
                >
                  <FiFilePlus aria-hidden="true" />
                  Create donation request
                </Link>
              )
            ) : (
              <button
                type="button"
                onClick={showAllStatuses}
                className="btn btn-outline btn-sm gap-2"
              >
                Show all requests
              </button>
            )}
          </div>
        </div>
      )}

      {/* Table + pagination */}
      {view.status === "ready" && view.items.length > 0 && (
        <>
          <RequestTable
            requests={view.items}
            onChanged={refresh}
            caption="Your donation requests"
          />

          {view.totalPages > 1 && (
            <nav
              aria-label="Donation request pages"
              className="flex flex-col gap-3 border-t border-base-300 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <p className="text-xs text-base-content/55">
                Page {view.page} of {view.totalPages}
              </p>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={view.page <= 1}
                  className="btn btn-outline btn-xs gap-1 sm:btn-sm"
                >
                  <FiChevronLeft aria-hidden="true" />
                  Previous
                </button>

                {pageItems.map((item) =>
                  typeof item === "number" ? (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      aria-label={`Page ${item}`}
                      aria-current={item === view.page ? "page" : undefined}
                      className={`btn btn-xs sm:btn-sm ${
                        item === view.page ? "btn-primary" : "btn-ghost"
                      }`}
                    >
                      {item}
                    </button>
                  ) : (
                    <span
                      key={item}
                      className="px-1 text-xs text-base-content/40"
                      aria-hidden="true"
                    >
                      &hellip;
                    </span>
                  ),
                )}

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) =>
                      Math.min(Math.max(1, view.totalPages), current + 1),
                    )
                  }
                  disabled={view.page >= view.totalPages}
                  className="btn btn-outline btn-xs gap-1 sm:btn-sm"
                >
                  Next
                  <FiChevronRight aria-hidden="true" />
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </section>
  );
}
