"use client";

import { useMemo, useState } from "react";
import { useBookings } from "@/lib/hooks";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import { useRouter } from "next/navigation";


const tabs = [
  { label: "Upcoming", value: "Upcoming", count: 12 },
  { label: "Unconfirmed", value: "Pending", count: 3 },
  { label: "Past", value: "Past", count: 0 },
  { label: "Cancelled", value: "Cancelled", count: 0 },
] as const;

export default function BookingsPage() {
  const { data, isLoading, isError, refetch } = useBookings();
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("Upcoming");
  const router = useRouter();

  const filtered = useMemo(() => {
    const all = data ?? [];
    if (tab === "Cancelled") return all.filter((b) => b.status === "Cancelled");
    if (tab === "Past") return [];
    if (tab === "Pending") return all.filter((b) => b.status === "Pending");
    return all.filter((b) => b.status !== "Cancelled");
  }, [data, tab]);

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Bookings"
        subtitle="Every booking is tied to a qualified lead."
        actions={<button className="btn btn-outline" onClick={() => window.print()}>Export</button>}
      />

      <div className="border-b border-line" role="tablist" aria-label="Filter bookings">
        {tabs.map((t) => (
          <button key={t.value} role="tab" aria-selected={tab === t.value} className={`tab ${tab === t.value ? "active" : ""}`} onClick={() => setTab(t.value)}>
            {t.label} ({t.count})
          </button>
        ))}
      </div>

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load bookings.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      <div className="card">
        <div className="tbl-wrap">
          <table className="tbl min-w-[820px]">
            <thead>
              <tr><th>When</th><th>Lead</th><th>Qualification</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {isLoading
                ? Array.from({ length: 5 }).map((_, i) => <tr key={i}><td colSpan={5}><div className="skeleton h-7" /></td></tr>)
                : filtered.map((booking) => (
                    <tr key={booking.id} className="row-link" onClick={() => router.push("/app/leads/riya-sharma")}>
                      <td>
                        <p className="font-semibold">{booking.when}</p>
                        <p className="text-[11px] font-medium text-mut3">{booking.whenSub}</p>
                      </td>
                      <td>
                        <p className="font-semibold">{booking.leadName}</p>
                        <p className="text-[11px] font-medium text-mut3">{booking.leadEmail}</p>
                      </td>
                      <td><StatusBadge status={booking.qualification} /></td>
                      <td><StatusBadge status={booking.status} /></td>
                      <td className="text-right"><button className="btn btn-outline btn-sm" onClick={(e) => { e.stopPropagation(); router.push("/app/leads/riya-sharma"); }}>Details</button></td>
                    </tr>
                  ))}
              {!isLoading && filtered.length === 0 && (
                <tr><td colSpan={5} className="py-10 text-center text-[13px] text-mut2">No bookings here yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
