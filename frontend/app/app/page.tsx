"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useOverview } from "@/lib/hooks";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import PageHeader from "@/components/PageHeader";

export default function OverviewPage() {
  const { data, isLoading, isError, refetch } = useOverview();
  const router = useRouter();

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Good afternoon, Atharva"
        subtitle="Here is how your funnels performed in the last 30 days."
        actions={
          <>
            <button className="btn btn-outline" onClick={() => navigator.clipboard?.writeText("https://calforads.com/f/agency-discovery")}>Copy form link</button>
            <Link href="/app/forms" className="btn btn-primary">+ New form</Link>
          </>
        }
      />

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load your dashboard.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {isLoading || !data
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-[104px] skeleton" />)
          : data.stats.map((s) => <StatCard key={s.label} label={s.label} value={s.value} sub={s.sub} />)}
      </div>

      <div className="grid gap-5 xl:grid-cols-5">
        {/* Chart card */}
        <div className="card p-6 xl:col-span-3">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Qualified bookings per week</h2>
            <span className="badge badge-gray">Last 12 weeks</span>
          </div>
          <div className="mt-6 flex h-44 items-end gap-[3.5%]" role="img" aria-label="Bar chart of qualified bookings per week over the last 12 weeks, trending upward">
            {isLoading || !data
              ? Array.from({ length: 12 }).map((_, i) => <div key={i} className="skeleton h-24 flex-1" />)
              : data.weekly.map((week, i) => (
                  <div key={i} className="flex h-full flex-1 flex-col justify-end">
                    <div
                      className={`w-full rounded-[5px] ${week.highlight ? "bg-green" : "bg-ink"}`}
                      style={{ height: `${(week.value / 24) * 100}%` }}
                    />
                  </div>
                ))}
          </div>
        </div>

        {/* Setup checklist */}
        <div className="card p-6 xl:col-span-2">
          <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Setup checklist</h2>
          <p className="mt-1 text-[12px] font-medium text-mut2">5 of 7 done</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-fill" role="progressbar" aria-valuenow={5} aria-valuemin={0} aria-valuemax={7} aria-label="Setup progress">
            <div className="h-full rounded-full bg-green" style={{ width: "71%" }} />
          </div>
          <ul className="mt-4 grid gap-3">
            {isLoading || !data
              ? Array.from({ length: 7 }).map((_, i) => <li key={i} className="skeleton h-5" />)
              : data.checklist.map((item) => (
                  <li key={item.label} className="flex items-center gap-2.5 text-[13px] font-medium">
                    {item.done ? (
                      <svg viewBox="0 0 24 24" className="h-4 w-4 flex-none text-ink" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 13l4.5 4.5L19 8" /></svg>
                    ) : item.current ? (
                      <span className="flex h-4 w-4 flex-none items-center justify-center" aria-hidden="true">
                        <span className="h-3.5 w-3.5 rounded-full border-2 border-amberx" />
                      </span>
                    ) : (
                      <span className="h-4 w-4 flex-none rounded-full border-2 border-inputline" aria-hidden="true" />
                    )}
                    <span className={item.done ? "text-mut1" : item.current ? "font-semibold text-amberx" : "text-mut3"}>
                      {item.label}
                    </span>
                  </li>
                ))}
          </ul>
        </div>
      </div>

      {/* Recent leads */}
      <div className="card">
        <div className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Recent leads</h2>
          <Link href="/app/leads" className="text-[13px] font-semibold text-ink hover:underline">View all</Link>
        </div>
        <div className="tbl-wrap">
          <table className="tbl min-w-[720px]">
            <thead>
              <tr><th>Lead</th><th>Form</th><th>Status</th><th>Campaign</th><th>When</th></tr>
            </thead>
            <tbody>
              {isLoading || !data
                ? Array.from({ length: 3 }).map((_, i) => <tr key={i}><td colSpan={5}><div className="skeleton h-6" /></td></tr>)
                : data.recentLeads.map((lead) => (
                    <tr key={lead.id} className="row-link" onClick={() => router.push(`/app/leads/${lead.id}`)}>
                      <td><Link href={`/app/leads/${lead.id}`} className="font-semibold text-ink hover:underline">{lead.name}</Link></td>
                      <td className="text-mut1">{lead.form}</td>
                      <td><StatusBadge status={lead.status} /></td>
                      <td className="text-mut1">{lead.campaign}</td>
                      <td className="text-mut2">{lead.submitted}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
