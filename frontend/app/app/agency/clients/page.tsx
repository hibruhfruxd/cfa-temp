"use client";

import Link from "next/link";
import { useClients } from "@/lib/hooks";
import PageHeader from "@/components/PageHeader";

export default function AgencyClientsPage() {
  const { data, isLoading, isError, refetch } = useClients();

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Clients"
        subtitle="One workspace. Every client funnel."
        actions={<Link href="/app/settings" className="btn btn-primary">+ Add client</Link>}
      />

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load clients.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="card h-[220px] skeleton" />)
          : data?.map((client) => (
              <div key={client.id} className="card flex flex-col p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-fill text-[15px] font-extrabold tracking-tight">
                    {client.name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase()}
                  </span>
                  <div>
                    <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">{client.name}</h2>
                    <p className="mono text-[11px] text-mut3">{client.slug}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className={`badge ${client.meta ? "badge-green" : "badge-gray"}`}>{client.meta ? "Meta Pixel + CAPI" : "Meta not connected"}</span>
                  <span className={`badge ${client.calendar ? "badge-green" : "badge-gray"}`}>{client.calendar ? "Calendar connected" : "Calendar not connected"}</span>
                </div>
                <div className="mt-5 flex gap-6 border-t border-line pt-4">
                  <div>
                    <p className="text-[11px] font-medium text-mut3">Leads</p>
                    <p className="text-[17px] font-extrabold">{client.leads}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-mut3">Qualified</p>
                    <p className="text-[17px] font-extrabold">{client.qualifiedPct}%</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-medium text-mut3">Spend</p>
                    <p className="text-[17px] font-extrabold">{client.spend}</p>
                  </div>
                </div>
                <Link href="/app" className="btn btn-outline btn-sm mt-4 w-full">Open workspace</Link>
              </div>
            ))}
      </div>
    </div>
  );
}
