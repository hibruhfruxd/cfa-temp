"use client";

import { useMemo, useState } from "react";
import { useConversionEvents, useResendConversionEvent } from "@/lib/hooks";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import StatCard from "@/components/StatCard";
import { trackingStats } from "@/lib/mock";

export default function TrackingPage() {
  const { data, isLoading, isError, refetch } = useConversionEvents();
  const resend = useResendConversionEvent();
  const [status, setStatus] = useState("All");
  const [resentIds, setResentIds] = useState<string[]>([]);

  const filtered = useMemo(
    () => (data ?? []).filter((e) => (status === "All" ? true : e.status === status)),
    [data, status],
  );

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Conversion events"
        subtitle="Proof that Meta only received qualified, confirmed bookings."
        actions={
          <label className="relative">
            <span className="sr-only">Filter by status</span>
            <select className="input appearance-none pr-9" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
              {["All", "Verified", "Warning", "Error"].map((s) => <option key={s} value={s}>Status: {s}</option>)}
            </select>
            <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mut3" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
          </label>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-[92px] skeleton" />)
          : trackingStats.map((s) => <StatCard key={s.label} label={s.label} value={s.value} tone={s.tone} />)}
      </div>

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load events.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      {/* Events table */}
      <div className="card">
        <div className="tbl-wrap">
          <table className="tbl min-w-[860px]">
            <thead>
              <tr><th>Event</th><th>Booking</th><th>Meta CAPI</th><th>Pixel</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={6}><div className="skeleton h-8" /></td></tr>)
                : filtered.map((event) => (
                    <tr key={event.id}>
                      <td>
                        <p className="text-[13px] font-bold">QualifiedBooking</p>
                        <p className="mono text-[11px] text-mut3">{event.eventId}</p>
                      </td>
                      <td className="font-semibold">{event.bookingPerson}</td>
                      <td>
                        {event.capi === "Failed"
                          ? <span className="badge badge-red">{event.capiNote ?? "Failed"}</span>
                          : <StatusBadge status="Sent" />}
                      </td>
                      <td>
                        <span className={`badge ${event.pixel === "Fired" ? "badge-green" : "badge-amber"}`}>{event.pixel}</span>
                      </td>
                      <td><StatusBadge status={event.status} /></td>
                      <td className="text-right">
                        {event.status === "Error" && (
                          <button
                            className="btn btn-outline btn-sm"
                            disabled={resend.isPending || resentIds.includes(event.id)}
                            onClick={() => resend.mutate(event.id, { onSuccess: () => setResentIds((prev) => [...prev, event.id]) })}
                          >
                            {resentIds.includes(event.id) ? "Queued" : "Resend"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              {!isLoading && filtered.length === 0 && (
                <tr><td colSpan={6} className="py-10 text-center text-[13px] text-mut2">No events with this status.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-[12px] text-mut3">Form submits, disqualified leads, pending and cancelled bookings never create a QualifiedBooking event.</p>
    </div>
  );
}
