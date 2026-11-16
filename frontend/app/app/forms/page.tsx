"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useForms } from "@/lib/hooks";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";

const tabs = [
  { label: "All", value: "all" },
  { label: "Published", value: "published" },
  { label: "Drafts", value: "draft" },
  { label: "Archived", value: "archived" },
] as const;

export default function FormsPage() {
  const { data, isLoading, isError, refetch } = useForms();
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("all");
  const [copied, setCopied] = useState("");

  const filtered = useMemo(() => (data ?? []).filter((f) => (tab === "all" ? true : f.status === tab)), [data, tab]);
  const counts = useMemo(() => ({
    all: data?.length ?? 0,
    published: data?.filter((f) => f.status === "published").length ?? 0,
    draft: data?.filter((f) => f.status === "draft").length ?? 0,
    archived: data?.filter((f) => f.status === "archived").length ?? 0,
  }), [data]);

  function copyLink(slug: string) {
    navigator.clipboard?.writeText(`https://calforads.com/f/${slug}`);
    setCopied(slug);
    window.setTimeout(() => setCopied(""), 1800);
  }

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Forms"
        subtitle="Qualification forms your ads send people to."
        actions={<Link href="/app/forms/agency-discovery" className="btn btn-primary">+ New form</Link>}
      />

      <div className="border-b border-line" role="tablist" aria-label="Filter forms by status">
        {tabs.map((t) => (
          <button key={t.value} role="tab" aria-selected={tab === t.value} className={`tab ${tab === t.value ? "active" : ""}`} onClick={() => setTab(t.value)}>
            {t.label} ({counts[t.value]})
          </button>
        ))}
      </div>

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load forms.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="card h-[210px] skeleton" />)
          : filtered.map((form) => (
              <div key={form.id} className="card flex flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-[16px] font-extrabold tracking-[-0.02em]">{form.name}</h2>
                  <StatusBadge status={form.status === "published" ? "Published" : form.status === "draft" ? "Draft" : "Archived"} />
                </div>
                <p className="mono mt-1 text-[12px] text-mut3">calforads.com/f/{form.slug}</p>

                <div className="mt-5 flex gap-8">
                  {[
                    { label: "Leads", value: String(form.leads) },
                    { label: "Qualified", value: `${form.qualifiedPct}%` },
                    { label: "Booked", value: String(form.booked) },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <p className="text-[11px] font-medium text-mut3">{stat.label}</p>
                      <p className="text-[19px] font-extrabold tracking-[-0.02em]">{stat.value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-auto border-t border-line pt-4">
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/app/forms/${form.id}`} className="btn btn-outline btn-sm">Edit</Link>
                    <button className="btn btn-outline btn-sm" onClick={() => copyLink(form.slug)}>
                      {copied === form.slug ? "Copied!" : "Copy link"}
                    </button>
                    <button className="btn btn-outline btn-sm" onClick={() => navigator.clipboard?.writeText(`https://calforads.com/f/${form.slug}-copy`)}>Duplicate</button>
                  </div>
                </div>
              </div>
            ))}
        {!isLoading && (
          <Link href="/app/forms/agency-discovery" className="flex min-h-[210px] flex-col items-center justify-center gap-2 rounded-card border border-dashed border-inputline bg-transparent p-6 text-center transition-colors hover:border-ink hover:bg-white">
            <span className="text-[26px] font-light text-mut3" aria-hidden="true">+</span>
            <span className="text-[14px] font-extrabold tracking-[-0.02em]">Start from a template</span>
            <span className="text-[12px] text-mut2">Agency, Coach, Real estate, Education</span>
          </Link>
        )}
        {!isLoading && filtered.length === 0 && (
          <p className="col-span-full py-10 text-center text-[13px] text-mut2">No forms in this view yet.</p>
        )}
      </div>
    </div>
  );
}
