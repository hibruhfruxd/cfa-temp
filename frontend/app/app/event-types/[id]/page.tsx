"use client";

import { Suspense, useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import PageHeader from "@/components/PageHeader";
import { api } from "@/lib/api";

function EventTypeDetailClient() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useQuery({ queryKey: ["event-type", id], queryFn: () => api.getEventType(id) });

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [duration, setDuration] = useState("30");
  const [location, setLocation] = useState("Google Meet");
  const [saved, setSaved] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  if (data && !hydrated) {
    setName(data.name);
    setSlug(data.slug);
    setDuration(String(data.durationMin));
    setLocation(data.location);
    setHydrated(true);
  }

  async function save() {
    await api.saveEventType(id, { name, slug, durationMin: Number(duration), location });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="grid max-w-[760px] gap-5">
      <PageHeader
        title={isLoading ? "Event type" : name || "Event type"}
        subtitle="Meetings qualified leads can book."
        actions={<button className="btn btn-primary" onClick={save}>{saved ? "Saved!" : "Save changes"}</button>}
      />
      <div className="card grid gap-4 p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="name">Name</label>
            <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="field-label" htmlFor="slug">URL slug</label>
            <input id="slug" className="input mono" value={slug} onChange={(e) => setSlug(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="duration">Duration</label>
            <select id="duration" className="input" value={duration} onChange={(e) => setDuration(e.target.value)}>
              {["15", "30", "45", "60"].map((d) => <option key={d} value={d}>{d} min</option>)}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="location">Location</label>
            <select id="location" className="input" value={location} onChange={(e) => setLocation(e.target.value)}>
              <option>Google Meet</option>
              <option>Zoom</option>
              <option>Phone call</option>
              <option>In person</option>
            </select>
          </div>
        </div>
        <div>
          <span className="field-label">Attached form</span>
          <p className="rounded-[11px] border border-line bg-fill2 px-4 py-3 text-[13px] font-medium text-mut1">Agency discovery <span className="mono text-mut3">calforads.com/f/agency-discovery</span></p>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-app" />}>
      <EventTypeDetailClient />
    </Suspense>
  );
}
