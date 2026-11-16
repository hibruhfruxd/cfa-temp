"use client";

import Link from "next/link";
import { useIntegrations } from "@/lib/hooks";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";

const hrefs: Record<string, string> = {
  meta: "/app/integrations/meta",
};

const descriptions: Record<string, string> = {
  meta: "Send QualifiedBooking only after a verified qualified booking.",
  "google-calendar": "Sync free/busy and create Meet links automatically.",
  webhooks: "POST every qualified booking to your own endpoint.",
  slack: "Get a message in Slack the moment a qualified booking lands.",
};

export default function IntegrationsPage() {
  const { data, isLoading, isError, refetch } = useIntegrations();

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Integrations"
        subtitle="Keep your ads. Keep your calendar. Add qualification."
      />

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load integrations.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      <div className="grid max-w-[900px] gap-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-[88px] skeleton" />)
          : data?.map((integration) => {
              const href = hrefs[integration.id];
              const inner = (
                <div className="flex items-center gap-4 p-5">
                  <span className="flex h-11 w-11 flex-none items-center justify-center rounded-[11px] bg-fill text-[12px] font-bold">
                    {integration.id === "meta" ? "M" : integration.id === "google-calendar" ? "G" : integration.id === "webhooks" ? "{}" : "S"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">{integration.name}</h2>
                    <p className="mt-0.5 text-[12px] leading-5 text-mut2">{descriptions[integration.id]}</p>
                  </div>
                  <StatusBadge status={integration.status} />
                </div>
              );
              return href ? (
                <Link key={integration.id} href={href} className="card transition-shadow hover:shadow-pop">{inner}</Link>
              ) : (
                <div key={integration.id} className="card">{inner}</div>
              );
            })}
      </div>
    </div>
  );
}
