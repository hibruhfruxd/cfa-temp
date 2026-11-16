"use client";

import { useState } from "react";
import Link from "next/link";
import { useEventTypes } from "@/lib/hooks";
import PageHeader from "@/components/PageHeader";
import Toggle from "@/components/Toggle";

export default function EventTypesPage() {
  const { data, isLoading, isError, refetch } = useEventTypes();
  const [active, setActive] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState("");

  const isOn = (id: string, fallback: boolean) => active[id] ?? fallback;

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Event types"
        subtitle="Meetings qualified leads can book."
        actions={<Link href="/app/event-types/discovery" className="btn btn-primary">+ New event type</Link>}
      />

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load event types.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      <div className="grid gap-4 max-w-[1000px]">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="card h-[104px] skeleton" />)
          : data?.map((eventType) => (
              <div key={eventType.id} className="card flex flex-wrap items-center gap-4 p-6">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[17px] font-extrabold tracking-[-0.02em]">
                    <Link href={`/app/event-types/${eventType.id}`} className="hover:underline">{eventType.name}</Link>
                    <span className="ml-2 align-middle text-[13px] font-medium text-mut3">/{eventType.slug}</span>
                  </h2>
                  <p className="mt-2 flex flex-wrap items-center gap-2.5 text-[12px] font-medium text-mut2">
                    <span className="badge badge-gray">{eventType.durationMin} min</span>
                    {eventType.location}
                    <span className="text-mut4">·</span>Form: {eventType.formName}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button className="btn btn-outline btn-sm" onClick={() => { navigator.clipboard?.writeText(`https://calforads.com/book/${eventType.slug}`); setCopied(eventType.id); window.setTimeout(() => setCopied(""), 1800); }}>
                    {copied === eventType.id ? "Copied!" : "Copy link"}
                  </button>
                  <Toggle
                    checked={isOn(eventType.id, eventType.active)}
                    onChange={(v) => setActive((prev) => ({ ...prev, [eventType.id]: v }))}
                    label={`${eventType.name} booking page active`}
                  />
                </div>
              </div>
            ))}
      </div>

      <p className="text-[12px] text-mut3">Only leads who pass your rules can see these booking pages.</p>
    </div>
  );
}
