"use client";

import { useState } from "react";
import { useMetaIntegration, useIntegrations } from "@/lib/hooks";
import { api } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";

export default function MetaIntegrationPage() {
  const { data, isLoading, isError, refetch } = useMetaIntegration();
  const { data: others } = useIntegrations();
  const [pixelId, setPixelId] = useState("");
  const [accessToken, setAccessToken] = useState("EAAB•••••••••••••••••");
  const [testEventCode, setTestEventCode] = useState("");
  const [eventName, setEventName] = useState("QualifiedBooking");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testSent, setTestSent] = useState(false);
  const [sending, setSending] = useState(false);

  const [initialized, setInitialized] = useState(false);
  if (data && !initialized) {
    setPixelId(data.pixelId);
    setAccessToken(data.accessTokenMasked);
    setTestEventCode(data.testEventCode);
    setEventName(data.eventName);
    setInitialized(true);
  }

  async function saveAndVerify() {
    setSaving(true);
    await api.saveMetaIntegration({ pixelId, accessToken, testEventCode, eventName });
    setSaving(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  async function sendTest() {
    setSending(true);
    await api.sendMetaTestEvent();
    setSending(false);
    setTestSent(true);
    window.setTimeout(() => setTestSent(false), 2400);
  }

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Meta Pixel + Conversions API"
        subtitle="Send QualifiedBooking only after a verified qualified booking."
        actions={<a href="/docs#meta" className="btn btn-outline">Docs</a>}
      />

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load Meta settings.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-5">
        {/* Form */}
        <div className="card p-6 xl:col-span-3">
          {isLoading || !data ? (
            <div className="grid gap-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-11" />)}</div>
          ) : (
            <div className="grid gap-4">
              <div>
                <label className="field-label" htmlFor="pixel-id">Pixel / Dataset ID</label>
                <input id="pixel-id" className="input" value={pixelId} onChange={(e) => setPixelId(e.target.value)} autoComplete="off" spellCheck={false} />
              </div>
              <div>
                <label className="field-label" htmlFor="access-token">Conversions API access token</label>
                <input id="access-token" className="input" type="password" value={accessToken} onChange={(e) => setAccessToken(e.target.value)} autoComplete="off" spellCheck={false} />
                <p className="mt-1.5 text-[11px] font-medium text-mut3">Encrypted at rest. Never shown again.</p>
              </div>
              <div>
                <label className="field-label" htmlFor="test-code">Test event code</label>
                <input id="test-code" className="input mono" value={testEventCode} onChange={(e) => setTestEventCode(e.target.value)} autoComplete="off" spellCheck={false} />
              </div>
              <div>
                <label className="field-label" htmlFor="event-name">Event name</label>
                <input id="event-name" className="input mono" value={eventName} onChange={(e) => setEventName(e.target.value)} autoComplete="off" spellCheck={false} />
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button className="btn btn-primary" onClick={saveAndVerify} disabled={saving}>
                  {saving ? "Verifying…" : saved ? "Verified!" : "Save and verify"}
                </button>
                <button className="btn btn-outline" onClick={sendTest} disabled={sending}>
                  {sending ? "Sending…" : testSent ? "Test event received" : "Send test event"}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-5 xl:col-span-2">
          {/* Connection status */}
          <div className="card p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Connection</h2>
              <StatusBadge status="Verified" />
            </div>
            <ul className="mt-4 grid gap-3">
              {(data?.connection ?? []).map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-[13px] font-medium text-mut1">
                  <svg viewBox="0 0 24 24" className="h-4 w-4 flex-none text-ink" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 13l4.5 4.5L19 8" /></svg>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Other integrations */}
          <div className="card p-6">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Other integrations</h2>
            <ul className="mt-4 divide-y divide-line">
              {(others ?? []).filter((i) => i.id !== "meta").map((integration) => (
                <li key={integration.id} className="flex items-center justify-between gap-4 py-3">
                  <span className="text-[13px] font-medium">{integration.name.replace(" + Conversions API", "")}</span>
                  <StatusBadge status={integration.status} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
