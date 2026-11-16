"use client";

import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import { useLead } from "@/lib/hooks";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";

function LeadDetailClient() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, refetch } = useLead(id);
  const [cancelled, setCancelled] = useState(false);

  if (isError) {
    return (
      <div className="card p-6 text-center">
        <p className="text-[14px] font-semibold">Couldn’t load this lead.</p>
        <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <PageHeader
        title={isLoading ? "Loading…" : data?.name ?? "Lead"}
        subtitle={data ? `${data.email} | ${data.phone}` : undefined}
        actions={
          <button className="btn btn-outline" onClick={() => setCancelled(true)} disabled={cancelled}>
            {cancelled ? "Booking cancelled" : "Cancel booking"}
          </button>
        }
      />

      <div className="grid items-start gap-5 xl:grid-cols-5">
        <div className="grid gap-5 xl:col-span-3">
          {/* Qualification */}
          <div className="card p-6">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Qualification</h2>
              {data && <StatusBadge status={data.status} />}
            </div>
            {isLoading || !data ? (
              <div className="mt-4 grid gap-3"><div className="skeleton h-5" /><div className="skeleton h-5" /><div className="skeleton h-5" /></div>
            ) : (
              <>
                <p className="mt-1.5 text-[12px] text-mut2">{data.matchedRule}</p>
                <dl className="mt-4 divide-y divide-line border-t border-line">
                  {data.answers.map((row) => (
                    <div key={row.question} className="grid grid-cols-[1fr_auto] items-center gap-4 py-3.5">
                      <dt className="text-[13px] text-mut1">{row.question}</dt>
                      <dd className="text-[13px] font-bold">{row.answer}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </div>

          {/* Timeline */}
          <div className="card p-6">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Timeline</h2>
            <ol className="mt-4 grid gap-4">
              {isLoading || !data
                ? Array.from({ length: 5 }).map((_, i) => <li key={i} className="skeleton h-5" />)
                : data.timeline.map((item) => (
                    <li key={item.label} className="grid grid-cols-[14px_1fr_auto] items-center gap-3 text-[13px]">
                      <span className="h-2.5 w-2.5 rounded-full bg-ink" aria-hidden="true" />
                      <span className="font-medium">{item.label}</span>
                      <span className="flex items-center gap-2">
                        {"delivered" in item && item.delivered ? <StatusBadge status="Delivered" /> : null}
                        <span className="text-[12px] font-medium text-mut3">{item.time}</span>
                      </span>
                    </li>
                  ))}
            </ol>
          </div>
        </div>

        <div className="grid gap-5 xl:col-span-2">
          {/* Source */}
          <div className="card p-6">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Source</h2>
            <dl className="mt-4 divide-y divide-line">
              {isLoading || !data
                ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-6 my-3" />)
                : data.source.map((row) => (
                    <div key={row.key} className="grid grid-cols-[110px_1fr] items-center gap-4 py-3">
                      <dt className="mono text-[12px] text-mut2">{row.key}</dt>
                      <dd className="mono text-[12px] font-semibold">{row.value}</dd>
                    </div>
                  ))}
            </dl>
          </div>

          {/* Booking */}
          <div className="card p-6">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Booking</h2>
            {isLoading || !data ? (
              <div className="skeleton mt-4 h-16" />
            ) : (
              <>
                <p className="mt-3 text-[14px] font-bold">{data.booking.title}</p>
                <p className="text-[12px] text-mut2">{cancelled ? "Cancelled" : data.booking.when}</p>
                <div className="mt-3 flex gap-2">
                  <StatusBadge status={cancelled ? "Cancelled" : data.booking.status} />
                  {data.booking.meetLinkSent && !cancelled && <span className="badge badge-gray">Meet link sent</span>}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-app" />}>
      <LeadDetailClient />
    </Suspense>
  );
}
