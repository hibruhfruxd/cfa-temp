"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLeads } from "@/lib/hooks";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { leads as allLeads } from "@/lib/mock";

export default function LeadsPage() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [form, setForm] = useState("All");
  const [campaign, setCampaign] = useState("All");
  const { data, isLoading, isError, refetch } = useLeads({ query, status, form, campaign });
  const router = useRouter();

  const formOptions = ["All", ...new Set(allLeads.map((l) => l.form))];
  const campaignOptions = ["All", ...new Set(allLeads.map((l) => l.campaign))];

  function exportCsv() {
    const rows = [["Name", "Email", "Status", "Form", "Campaign", "Budget", "Submitted"], ...(data ?? []).map((l) => [l.name, l.email, l.status, l.form, l.campaign, l.budget, l.submitted])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "calforads-leads.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Leads"
        subtitle="Everyone who submitted a form, qualified or not."
        actions={<button className="btn btn-outline" onClick={exportCsv}>Export CSV</button>}
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <input
          type="search"
          className="input max-w-[260px]"
          placeholder="Search name or email"
          aria-label="Search leads"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {[
          { value: status, set: setStatus, options: ["All", "Qualified", "Disqualified", "Review"], prefix: "Status" },
          { value: form, set: setForm, options: formOptions, prefix: "Form" },
          { value: campaign, set: setCampaign, options: campaignOptions, prefix: "Campaign" },
        ].map((f) => (
          <label key={f.prefix} className="relative">
            <span className="sr-only">Filter by {f.prefix}</span>
            <select className="input appearance-none pr-8" value={f.value} onChange={(e) => f.set(e.target.value)} aria-label={`Filter by ${f.prefix}`}>
              {f.options.map((o) => <option key={o} value={o}>{f.prefix}: {o}</option>)}
            </select>
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mut3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </label>
        ))}
        <select className="input w-auto appearance-none pr-8" defaultValue="30" aria-label="Date range">
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load leads.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      <div className="card">
        <div className="tbl-wrap">
          <table className="tbl min-w-[860px]">
            <thead>
              <tr><th>Lead</th><th>Status</th><th>Campaign</th><th>Budget</th><th>Submitted</th></tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 7 }).map((_, i) => <tr key={i}><td colSpan={5}><div className="skeleton h-7" /></td></tr>)
                : data?.map((lead) => (
                    <tr key={lead.id} className="row-link" onClick={() => router.push(`/app/leads/${lead.id}`)}>
                      <td>
                        <p className="font-semibold">{lead.name}</p>
                        <p className="text-[11px] font-medium text-mut3">{lead.email}</p>
                      </td>
                      <td><StatusBadge status={lead.status} /></td>
                      <td className="text-mut1">{lead.campaign}</td>
                      <td className="text-mut1">{lead.budget}</td>
                      <td className="text-mut2">{lead.submitted}</td>
                    </tr>
                  ))}
              {!isLoading && data?.length === 0 && (
                <tr><td colSpan={5} className="py-10 text-center text-[13px] text-mut2">No leads match these filters.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
