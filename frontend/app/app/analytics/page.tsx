"use client";

import { useAnalytics } from "@/lib/hooks";
import PageHeader from "@/components/PageHeader";

export default function AnalyticsPage() {
  const { data, isLoading, isError, refetch } = useAnalytics();

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Analytics"
        subtitle={data?.summary ?? "Loading campaign performance…"}
        actions={
          <>
            <button className="btn btn-outline">Last 30 days</button>
            <button className="btn btn-outline">All forms</button>
          </>
        }
      />

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load analytics.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {isLoading || !data
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="card h-[92px] skeleton" />)
          : data.kpis.map((kpi) => (
              <div key={kpi.label} className="card p-4">
                <p className="text-[11px] font-medium text-mut2">{kpi.label}</p>
                <p className="mt-1 text-[24px] font-extrabold leading-7 tracking-[-0.03em]">{kpi.value}</p>
              </div>
            ))}
      </div>

      {/* Funnel */}
      <div className="card p-6">
        <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Funnel</h2>
        <div className="mt-5 grid gap-3.5">
          {isLoading || !data
            ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-7" />)
            : data.funnel.map((stage) => (
                <div key={stage.stage} className="grid grid-cols-[110px_1fr_52px] items-center gap-3 sm:grid-cols-[150px_1fr_52px]">
                  <span className="text-[12.5px] font-medium text-mut1">{stage.stage}</span>
                  <div className="h-7 overflow-hidden rounded-md bg-fill">
                    <div
                      className={`h-full rounded-md ${stage.qualified ? "bg-green" : "bg-ink"}`}
                      style={{ width: `${(stage.value / stage.max) * 100}%` }}
                    />
                  </div>
                  <span className="text-right text-[13px] font-bold">{stage.value.toLocaleString()}</span>
                </div>
              ))}
        </div>
      </div>

      {/* Campaign table */}
      <div className="card">
        <div className="tbl-wrap">
          <table className="tbl min-w-[820px]">
            <thead>
              <tr><th>Campaign</th><th>Visitors</th><th>Qualified</th><th>Booked</th><th>Spend</th><th>Cost / qualified booking</th></tr>
            </thead>
            <tbody>
              {isLoading || !data
                ? Array.from({ length: 2 }).map((_, i) => <tr key={i}><td colSpan={6}><div className="skeleton h-7" /></td></tr>)
                : data.campaigns.map((c) => (
                    <tr key={c.name}>
                      <td className="font-semibold">{c.name}</td>
                      <td className="text-mut1">{c.visitors.toLocaleString()}</td>
                      <td className="text-mut1">{c.qualified.toLocaleString()}</td>
                      <td className="text-mut1">{c.booked}</td>
                      <td className="text-mut1">{c.spend}</td>
                      <td className="font-bold">{c.costPer}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
