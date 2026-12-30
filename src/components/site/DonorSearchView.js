"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { FiAlertCircle, FiDownload, FiMapPin, FiSearch } from "react-icons/fi";
import BloodBadge from "./BloodBadge";
import { BLOOD_GROUPS } from "@/lib/constants";
import { districts, getUpazilasByDistrictName } from "@/lib/locations";
import { api } from "@/lib/api";

const DEFAULT_QUERY = { bloodGroup: "", district: "", upazila: "", page: 1 };
const LOADING_VIEW = { status: "loading", data: [], total: 0, page: 1, totalPages: 0, error: "" };

export default function DonorSearchView() {
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  // What the API was asked for. The dropdowns above are only a draft until submitted,
  // so paging and the PDF never pick up a filter the person has not applied.
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [result, setResult] = useState(null);

  // Anything not answering the current query is stale, so show the skeleton.
  const view = result?.query === query ? result : LOADING_VIEW;
  const { status } = view;
  const hasAppliedFilters = Boolean(query.bloodGroup || query.district || query.upazila);
  const canClear = hasAppliedFilters || Boolean(bloodGroup || district || upazila);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const params = new URLSearchParams({ page: String(query.page), limit: "10" });
      if (query.bloodGroup) params.set("bloodGroup", query.bloodGroup);
      if (query.district) params.set("district", query.district);
      if (query.upazila) params.set("upazila", query.upazila);

      try {
        const response = await api(`/api/donors/search?${params.toString()}`, { public: true });
        if (cancelled) return;
        if (!Array.isArray(response.data)) throw new Error("The server sent an unexpected response.");

        // Donors can be removed or blocked between page clicks.
        const totalPages = Number(response.totalPages) || 0;
        const lastPage = Math.max(1, totalPages);
        if (query.page > lastPage) {
          setQuery({ ...query, page: lastPage });
          return;
        }

        setResult({
          query,
          status: "ready",
          data: response.data,
          total: Number(response.total) || 0,
          page: Number(response.page) || query.page,
          totalPages,
          error: "",
        });
      } catch (requestError) {
        if (cancelled) return;
        setResult({
          ...LOADING_VIEW,
          query,
          status: "error",
          error: requestError?.status >= 500
            ? "The server had a problem. Please try again in a moment."
            : requestError?.message || "Could not load donors.",
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [query]);

  function applyQuery(next) {
    const unchanged = Object.keys(DEFAULT_QUERY).every((key) => next[key] === query[key]);
    // Do not request what is already shown or on its way. After an error, do retry.
    if (unchanged && status !== "error") return;
    setQuery(next);
  }

  function submit(event) {
    event.preventDefault();
    applyQuery({ bloodGroup, district, upazila, page: 1 });
  }

  function clearFilters() {
    setBloodGroup("");
    setDistrict("");
    setUpazila("");
    applyQuery(DEFAULT_QUERY);
  }

  async function downloadPdf() {
    if (status !== "ready" || view.data.length === 0) {
      toast.error("There are no donors to download yet.");
      return;
    }

    try {
      const [{ jsPDF }, autoTableModule] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
      const doc = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });

      doc.setFillColor(20, 33, 61);
      doc.rect(0, 0, doc.internal.pageSize.getWidth(), 86, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text("RoktoSetu Donor Search", 40, 42);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(
        `Filters: Blood ${query.bloodGroup || "All"} | District ${query.district || "All"} | Upazila ${query.upazila || "All"}`,
        40,
        62,
      );

      const drawTable = autoTableModule.default || autoTableModule.autoTable;
      drawTable(doc, {
        startY: 112,
        margin: { left: 40, right: 40 },
        head: [["Name", "Blood Group", "District", "Upazila"]],
        body: view.data.map((donor) => [
          donor.name || "Anonymous donor",
          donor.bloodGroup || "-",
          donor.district || "-",
          donor.upazila || "-",
        ]),
        styles: { font: "helvetica", fontSize: 9, cellPadding: 8 },
        headStyles: { fillColor: [180, 18, 47], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [244, 246, 248] },
        tableLineColor: [220, 225, 230],
        tableLineWidth: 0.5,
      });

      const pageCount = doc.getNumberOfPages();
      for (let page = 1; page <= pageCount; page += 1) {
        doc.setPage(page);
        doc.setFontSize(9);
        doc.setTextColor(100, 110, 120);
        doc.text(`Page ${page} of ${pageCount}`, 40, doc.internal.pageSize.getHeight() - 24);
      }

      doc.save(`roktosetu-donor-search-${new Date().toISOString().slice(0, 10)}.pdf`);
      toast.success("Donor search PDF downloaded.");
    } catch {
      toast.error("Could not create the PDF. Please try again.");
    }
  }

  const upazilas = district ? getUpazilasByDistrictName(district) : [];

  return (
    <div className="space-y-7">
      <form onSubmit={submit} className="rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <label className="form-control">
            <span className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-base-content/50">Blood group</span>
            <select value={bloodGroup} onChange={(event) => setBloodGroup(event.target.value)} className="select select-bordered w-full">
              <option value="">All blood groups</option>
              {BLOOD_GROUPS.map((group) => <option key={group} value={group}>{group}</option>)}
            </select>
          </label>

          <label className="form-control">
            <span className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-base-content/50">District</span>
            <select value={district} onChange={(event) => { setDistrict(event.target.value); setUpazila(""); }} className="select select-bordered w-full">
              <option value="">All districts</option>
              {districts.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
            </select>
          </label>

          <label className="form-control">
            <span className="mb-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-base-content/50">Upazila</span>
            <select value={upazila} onChange={(event) => setUpazila(event.target.value)} disabled={!district} className="select select-bordered w-full">
              <option value="">All upazilas</option>
              {upazilas.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="submit" disabled={status === "loading"} className="btn btn-primary gap-2">
            {status === "loading" ? <span className="loading loading-spinner loading-sm" aria-hidden="true" /> : <FiSearch aria-hidden="true" />}
            Search donors
          </button>
          <button type="button" onClick={clearFilters} disabled={!canClear} className="btn btn-ghost">
            Clear filters
          </button>
        </div>
      </form>

      {status === "loading" && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" aria-label="Loading donor results" aria-busy="true">
          {[1, 2, 3, 4, 5, 6].map((item) => <div key={item} className="h-56 animate-pulse rounded-box border border-base-300 bg-base-100 p-5"><div className="h-16 w-16 rounded-full bg-base-200" /><div className="mt-5 h-5 w-2/3 rounded bg-base-200" /><div className="mt-3 h-4 w-1/2 rounded bg-base-200" /></div>)}
        </div>
      )}

      {status === "error" && (
        <div role="alert" className="rounded-box border border-error/25 bg-base-100 p-5">
          <div className="flex items-start gap-3"><FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-error" /><div><h2 className="font-semibold text-secondary">Could not load donors</h2><p className="mt-1 text-sm text-base-content/65">{view.error}</p></div></div>
          <button type="button" onClick={() => setQuery({ ...query })} className="btn btn-outline btn-sm mt-4">Try again</button>
        </div>
      )}

      {status === "ready" && view.data.length === 0 && (
        <div className="rounded-box border border-base-300 bg-base-100 px-6 py-14 text-center"><h2 className="font-display text-lg font-bold text-secondary">{hasAppliedFilters ? "No active donors found" : "No donors available yet"}</h2><p className="mt-2 text-sm text-base-content/55">{hasAppliedFilters ? "Try another blood group, district or upazila, or clear the filters." : "Active donors will appear here once they join."}</p></div>
      )}

      {status === "ready" && view.data.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-base-content/60">{view.total} active donor{view.total === 1 ? "" : "s"} found</p>
            <button type="button" onClick={downloadPdf} className="btn btn-outline btn-sm gap-2">
              <FiDownload aria-hidden="true" /> Download PDF
            </button>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {view.data.map((donor) => (
              <article key={donor.id} className="flex min-h-56 flex-col rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6">
                <div className="flex items-start justify-between gap-4"><div className="flex items-center gap-3"><div className="flex h-14 w-14 items-center justify-center rounded-full border border-base-300 bg-primary/10 font-display text-xl font-bold text-primary">{donor.name?.charAt(0) || "D"}</div><h2 className="font-display text-lg font-bold text-secondary">{donor.name || "Anonymous donor"}</h2></div><BloodBadge group={donor.bloodGroup} size="md" /></div>
                <p className="mt-auto flex items-center gap-2 text-sm text-base-content/65"><FiMapPin className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />{donor.upazila || "Unknown upazila"}, {donor.district || "Unknown district"}</p>
              </article>
            ))}
          </div>

          {view.totalPages > 1 && (
            <nav aria-label="Donor search pages" className="flex items-center justify-between rounded-box border border-base-300 bg-base-100 p-4"><button type="button" disabled={view.page <= 1} onClick={() => applyQuery({ ...query, page: view.page - 1 })} className="btn btn-outline btn-sm">Previous</button><p className="text-xs text-base-content/55">Page {view.page} of {view.totalPages}</p><button type="button" disabled={view.page >= view.totalPages} onClick={() => applyQuery({ ...query, page: view.page + 1 })} className="btn btn-outline btn-sm">Next</button></nav>
          )}
        </>
      )}
    </div>
  );
}
