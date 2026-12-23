"use client";

import { useCallback, useEffect, useState } from "react";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { api } from "@/lib/api";
import RequestTable from "./RequestTable";

const STATUS_OPTIONS = ["", "pending", "inprogress", "done", "canceled"];

export default function AllRequestsView({ role }) {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState(null);
  const key = `${status}|${page}|${reloadKey}`;
  const refresh = useCallback(() => setReloadKey((value) => value + 1), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const query = new URLSearchParams({ page: String(page), limit: "10" });
        if (status) query.set("status", status);
        const response = await api(`/api/donation-requests?${query.toString()}`);
        if (cancelled) return;
        const lastPage = Math.max(1, response.totalPages || 1);
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }
        setResult({ key, status: "ready", data: response.data || [], total: response.total || 0, page: response.page || page, totalPages: lastPage, error: "" });
      } catch (error) {
        if (cancelled) return;
        setResult({ key, status: "error", data: [], total: 0, page, totalPages: 0, error: error?.message || "Could not load all requests." });
      }
    })();
    return () => { cancelled = true; };
  }, [key, page, status]);

  const view = result?.key === key ? result : { status: "loading", data: [], page, total: 0, totalPages: 0, error: "" };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-box border border-base-300 bg-base-100 p-4">
        <label className="form-control">
          <span className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-base-content/50">Filter by status</span>
          <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="select select-bordered select-sm min-w-44">
            {STATUS_OPTIONS.map((option) => (
              <option key={option || "all"} value={option}>{option ? option.replace("inprogress", "in progress") : "All statuses"}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={refresh} className="btn btn-outline btn-sm gap-2"><FiRefreshCw aria-hidden="true" /> Refresh</button>
      </div>

      {view.status === "loading" && (
        <div className="h-72 animate-pulse rounded-box border border-base-300 bg-base-100 p-5" aria-label="Loading all donation requests" />
      )}

      {view.status === "error" && (
        <div role="alert" className="rounded-box border border-error/25 bg-base-100 p-5">
          <div className="flex items-start gap-3"><FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-error" /><div><p className="font-semibold text-secondary">Could not load requests</p><p className="mt-1 text-sm text-base-content/65">{view.error}</p></div></div>
          <button type="button" onClick={refresh} className="btn btn-outline btn-sm mt-4 gap-2"><FiRefreshCw /> Try again</button>
        </div>
      )}

      {view.status === "ready" && view.data.length === 0 && (
        <div className="rounded-box border border-base-300 bg-base-100 px-6 py-14 text-center"><h2 className="font-display text-lg font-bold text-secondary">No donation requests found</h2><p className="mt-2 text-sm text-base-content/55">Try another status or refresh the list.</p></div>
      )}

      {view.status === "ready" && view.data.length > 0 && (
        <>
          <RequestTable
            requests={view.data}
            onChanged={refresh}
            allowStatus
            allowEdit={role === "admin"}
            allowDelete={role === "admin"}
            caption="All donation requests"
          />
          {view.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-box border border-base-300 bg-base-100 p-4">
              <button type="button" disabled={view.page <= 1} onClick={() => setPage((value) => value - 1)} className="btn btn-outline btn-sm">Previous</button>
              <p className="text-xs text-base-content/55">Page {view.page} of {view.totalPages}</p>
              <button type="button" disabled={view.page >= view.totalPages} onClick={() => setPage((value) => value + 1)} className="btn btn-outline btn-sm">Next</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
