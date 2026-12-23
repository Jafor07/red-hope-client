"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiAlertCircle, FiRefreshCw } from "react-icons/fi";
import { api } from "@/lib/api";
import UserAvatar from "@/components/site/UserAvatar";
import ConfirmDialog from "./ConfirmDialog";

export default function AllUsersView({ currentUserId }) {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [pending, setPending] = useState(null);
  const key = `${status}|${page}|${reloadKey}`;
  const refresh = useCallback(() => setReloadKey((value) => value + 1), []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const query = new URLSearchParams({ page: String(page), limit: "10" });
        if (status) query.set("status", status);
        const response = await api(`/api/users?${query.toString()}`);
        if (cancelled) return;
        const lastPage = Math.max(1, response.totalPages || 1);
        if (page > lastPage) { setPage(lastPage); return; }
        setResult({ key, status: "ready", data: response.data || [], total: response.total || 0, page: response.page || page, totalPages: lastPage, error: "" });
      } catch (error) {
        if (cancelled) return;
        setResult({ key, status: "error", data: [], page, totalPages: 0, error: error?.message || "Could not load users." });
      }
    })();
    return () => { cancelled = true; };
  }, [key, page, status]);

  async function confirmAction() {
    if (!pending || busyId) return;
    setBusyId(pending.user.id);
    try {
      const response = await api(`/api/users/${pending.user.id}/${pending.type}`, {
        method: "PATCH",
        body: pending.type === "status" ? { status: pending.value } : { role: pending.value },
      });
      toast.success(response.message || "User updated");
      setPending(null);
      refresh();
    } catch (error) {
      toast.error(error?.message || "Could not update the user.");
      if (error?.status === 404) setPending(null);
    } finally {
      setBusyId(null);
    }
  }

  const view = result?.key === key ? result : { status: "loading", data: [], page, totalPages: 0, error: "" };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 rounded-box border border-base-300 bg-base-100 p-4">
        <label className="form-control"><span className="mb-1 text-xs font-semibold uppercase tracking-[0.12em] text-base-content/50">Filter by status</span><select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="select select-bordered select-sm min-w-44"><option value="">All accounts</option><option value="active">Active</option><option value="blocked">Blocked</option></select></label>
        <button type="button" onClick={refresh} className="btn btn-outline btn-sm gap-2"><FiRefreshCw /> Refresh</button>
      </div>

      {view.status === "loading" && <div className="h-72 animate-pulse rounded-box border border-base-300 bg-base-100" aria-label="Loading users" />}
      {view.status === "error" && <div role="alert" className="rounded-box border border-error/25 bg-base-100 p-5"><div className="flex items-start gap-3"><FiAlertCircle className="mt-0.5 h-5 w-5 text-error" /><div><p className="font-semibold text-secondary">Could not load users</p><p className="mt-1 text-sm text-base-content/65">{view.error}</p></div></div><button type="button" onClick={refresh} className="btn btn-outline btn-sm mt-4 gap-2"><FiRefreshCw /> Try again</button></div>}
      {view.status === "ready" && view.data.length === 0 && <div className="rounded-box border border-base-300 bg-base-100 px-6 py-14 text-center"><h2 className="font-display text-lg font-bold text-secondary">No users found</h2><p className="mt-2 text-sm text-base-content/55">Try another account status or refresh.</p></div>}

      {view.status === "ready" && view.data.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-box border border-base-300 bg-base-100">
            <table className="table table-sm min-w-[760px]">
              <caption className="sr-only">All RoktoSetu users</caption>
              <thead><tr className="border-base-300 text-[11px] uppercase tracking-[0.08em] text-base-content/50"><th>Name</th><th>Email</th><th>Blood</th><th>Role</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
              <tbody>{view.data.map((user) => {
                const isCurrentAdmin = user.id === currentUserId;
                return (
                  <tr key={user.id} className="border-base-300"><td><div className="flex items-center gap-2.5"><UserAvatar user={user} className="h-9 w-9" /><p className="font-semibold text-secondary">{user.name}</p></div></td><td className="break-all text-secondary">{user.email}</td><td><span className="badge badge-outline">{user.bloodGroup || "—"}</span></td><td><span className="badge badge-neutral badge-sm capitalize">{user.role}</span></td><td><span className={`badge badge-sm ${user.status === "active" ? "badge-success" : "badge-error"}`}>{user.status}</span></td><td><div className="flex flex-wrap justify-end gap-1.5"><button type="button" disabled={busyId === user.id || isCurrentAdmin} onClick={() => setPending({ user, type: "status", value: user.status === "active" ? "blocked" : "active", title: user.status === "active" ? "Block this account?" : "Unblock this account?" })} className={`btn btn-xs ${user.status === "active" ? "btn-error" : "btn-success"}`}>{user.status === "active" ? "Block" : "Unblock"}</button><button type="button" disabled={busyId === user.id || isCurrentAdmin || user.role === "donor"} onClick={() => setPending({ user, type: "role", value: "donor", title: `Make ${user.name} a donor?` })} className="btn btn-outline btn-xs">Make donor</button><button type="button" disabled={busyId === user.id || isCurrentAdmin || user.role === "volunteer"} onClick={() => setPending({ user, type: "role", value: "volunteer", title: `Make ${user.name} a volunteer?` })} className="btn btn-outline btn-xs">Make volunteer</button><button type="button" disabled={busyId === user.id || isCurrentAdmin || user.role === "admin"} onClick={() => setPending({ user, type: "role", value: "admin", title: `Make ${user.name} an admin?` })} className="btn btn-primary btn-xs">Make admin</button></div></td></tr>
                );
              })}</tbody>
            </table>
          </div>
          {view.totalPages > 1 && <div className="flex items-center justify-between rounded-box border border-base-300 bg-base-100 p-4"><button type="button" disabled={view.page <= 1} onClick={() => setPage((value) => value - 1)} className="btn btn-outline btn-sm">Previous</button><p className="text-xs text-base-content/55">Page {view.page} of {view.totalPages}</p><button type="button" disabled={view.page >= view.totalPages} onClick={() => setPage((value) => value + 1)} className="btn btn-outline btn-sm">Next</button></div>}
        </>
      )}

      {pending && <ConfirmDialog open title={pending.title} description={pending.type === "status" ? "This changes the account status immediately in MongoDB. The change affects sign-in and protected actions without waiting for a token refresh." : "This changes the account role immediately. The account will receive the new dashboard permissions on its next protected request."} confirmLabel="Confirm change" tone={pending.type === "status" && pending.value === "blocked" ? "danger" : "primary"} busy={Boolean(busyId)} onCancel={() => { if (!busyId) setPending(null); }} onConfirm={confirmAction} />}
    </div>
  );
}
