"use client";

import { useState } from "react";
import PageHeader from "@/components/PageHeader";
import Toggle from "@/components/Toggle";

export default function SettingsPage() {
  const [workspaceName, setWorkspaceName] = useState("Nexara Works");
  const [slug, setSlug] = useState("nexxara-works");
  const [email, setEmail] = useState("hello@nexxaraworks.co");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [weekStartsMonday, setWeekStartsMonday] = useState(true);
  const [saved, setSaved] = useState(false);

  function save() {
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="grid max-w-[760px] gap-5">
      <PageHeader
        title="Settings"
        subtitle="Workspace details and preferences."
        actions={<button className="btn btn-primary" onClick={save}>{saved ? "Saved!" : "Save changes"}</button>}
      />

      <div className="card grid gap-4 p-6">
        <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Workspace</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="field-label" htmlFor="workspace-name">Workspace name</label>
            <input id="workspace-name" className="input" value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} />
          </div>
          <div>
            <label className="field-label" htmlFor="slug">Workspace slug</label>
            <input id="slug" className="input mono" value={slug} onChange={(e) => setSlug(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="field-label" htmlFor="contact-email">Contact email</label>
          <input id="contact-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="field-label" htmlFor="timezone">Timezone</label>
          <select id="timezone" className="input" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
            <option>Asia/Kolkata</option>
            <option>Asia/Dubai</option>
            <option>Europe/London</option>
            <option>America/New_York</option>
            <option>America/Los_Angeles</option>
          </select>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
          <span className="text-[13px] font-semibold">Week starts on Monday</span>
          <Toggle checked={weekStartsMonday} onChange={setWeekStartsMonday} label="Week starts on Monday" />
        </div>
      </div>

      <div className="card border-redbg p-6">
        <h2 className="text-[15px] font-extrabold tracking-[-0.02em] text-redtx">Delete workspace</h2>
        <p className="mt-1.5 text-[13px] leading-6 text-mut2">Deleting removes all forms, leads and bookings. This cannot be undone.</p>
        <button className="btn btn-outline btn-sm mt-4 !border-redtx !text-redtx hover:!bg-redbg">Delete this workspace</button>
      </div>
    </div>
  );
}
