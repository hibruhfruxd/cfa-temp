"use client";

import { useState } from "react";
import { useAvailability } from "@/lib/hooks";
import { api } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import Toggle from "@/components/Toggle";

export default function AvailabilityPage() {
  const { data, isLoading, isError, refetch } = useAvailability();
  const [rows, setRows] = useState(data?.rows ?? []);
  const [minimumNotice, setMinimumNotice] = useState("4 hours");
  const [bufferBefore, setBufferBefore] = useState("10 min");
  const [bufferAfter, setBufferAfter] = useState("10 min");
  const [checkConflicts, setCheckConflicts] = useState(true);
  const [saved, setSaved] = useState(false);
  const [initialized, setInitialized] = useState(false);

  if (data && !initialized) {
    setRows(data.rows);
    setMinimumNotice(data.rules.minimumNotice);
    setBufferBefore(data.rules.bufferBefore);
    setBufferAfter(data.rules.bufferAfter);
    setCheckConflicts(data.rules.checkConflicts);
    setInitialized(true);
  }

  async function save() {
    await api.saveAvailability({ rows, minimumNotice, bufferBefore, bufferAfter, checkConflicts });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Availability"
        subtitle="Working hours used to generate booking slots."
        actions={<button className="btn btn-primary" onClick={save}>{saved ? "Saved!" : "Save changes"}</button>}
      />

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load availability.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-5">
        {/* Weekly hours */}
        <div className="card xl:col-span-3">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Weekly hours</h2>
            <span className="badge badge-gray">Asia/Kolkata</span>
          </div>
          {isLoading && !data
            ? <div className="grid gap-4 p-6">{Array.from({ length: 7 }).map((_, i) => <div key={i} className="skeleton h-10" />)}</div>
            : (
              <ul className="divide-y divide-line">
                {rows.map((row) => (
                  <li key={row.day} className="grid grid-cols-[44px_56px_1fr] items-center gap-4 px-6 py-4">
                    <Toggle
                      checked={row.enabled}
                      onChange={(v) => setRows((prev) => prev.map((r) => (r.day === row.day ? { ...r, enabled: v, hours: v ? (r.day === "Mon" ? "09:00 - 13:00, 14:00 - 18:00" : r.day === "Fri" ? "10:00 - 16:00" : "09:00 - 18:00") : "Unavailable" } : r)))}
                      label={`${row.day} working`}
                    />
                    <span className="text-[14px] font-bold">{row.day}</span>
                    <input
                      className={`input !py-2.5 text-[13px] font-medium ${row.enabled ? "" : "text-mut4"}`}
                      value={row.hours}
                      disabled={!row.enabled}
                      onChange={(e) => setRows((prev) => prev.map((r) => (r.day === row.day ? { ...r, hours: e.target.value } : r)))}
                      aria-label={`${row.day} hours`}
                    />
                  </li>
                ))}
              </ul>
            )}
        </div>

        <div className="grid gap-5 xl:col-span-2">
          {/* Booking rules */}
          <div className="card p-6">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Booking rules</h2>
            <div className="mt-4">
              <label className="field-label" htmlFor="min-notice">Minimum notice</label>
              <input id="min-notice" className="input" value={minimumNotice} onChange={(e) => setMinimumNotice(e.target.value)} />
            </div>
            <div className="mt-4">
              <span className="field-label" id="buffer-label">Buffer before / after</span>
              <div className="grid grid-cols-2 gap-2" role="group" aria-labelledby="buffer-label">
                <input className="input" value={bufferBefore} onChange={(e) => setBufferBefore(e.target.value)} aria-label="Buffer before" />
                <input className="input" value={bufferAfter} onChange={(e) => setBufferAfter(e.target.value)} aria-label="Buffer after" />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between gap-4">
              <span className="text-[13px] font-semibold">Check Google Calendar for conflicts</span>
              <Toggle checked={checkConflicts} onChange={setCheckConflicts} label="Check Google Calendar for conflicts" />
            </div>
          </div>

          {/* Date overrides */}
          <div className="card p-6">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Date overrides</h2>
            <ul className="mt-4 grid gap-3">
              {data?.overrides.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3">
                  <span className="text-[13px] font-medium">{o.date}</span>
                  <span className={`badge ${o.kind === "unavailable" ? "badge-red" : "badge-amber"}`}>{o.label}</span>
                </li>
              ))}
            </ul>
            <button className="btn btn-outline btn-sm mt-4">+ Add override</button>
          </div>
        </div>
      </div>
    </div>
  );
}
