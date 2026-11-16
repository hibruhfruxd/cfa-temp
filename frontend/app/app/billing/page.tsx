"use client";

import { useBilling } from "@/lib/hooks";
import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";

export default function BillingPage() {
  const { data, isLoading, isError, refetch } = useBilling();
  const usedPct = data ? Math.round((data.leadsUsed / data.leadsLimit) * 100) : 0;

  return (
    <div className="grid gap-5">
      <PageHeader
        title="Billing"
        subtitle="Your plan, usage and invoices."
        actions={<button className="btn btn-outline">Manage payment method</button>}
      />

      {isError && (
        <div className="card p-6 text-center">
          <p className="text-[14px] font-semibold">Couldn’t load billing.</p>
          <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-5">
        {/* Plan + usage */}
        <div className="card p-6 xl:col-span-2">
          {isLoading || !data ? (
            <div className="skeleton h-40" />
          ) : (
            <>
              <div className="flex items-start justify-between">
                <div>
                  <p className="label">Current plan</p>
                  <p className="mt-1.5 text-[28px] font-extrabold tracking-[-0.03em]">{data.plan}</p>
                </div>
                <p className="text-right"><span className="text-[28px] font-extrabold tracking-[-0.03em]">{data.price}</span><span className="text-[13px] font-medium text-mut3">{data.cycle}</span></p>
              </div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-fill" role="progressbar" aria-valuenow={data.leadsUsed} aria-valuemin={0} aria-valuemax={data.leadsLimit} aria-label="Leads used this cycle">
                <div className="h-full rounded-full bg-ink" style={{ width: `${usedPct}%` }} />
              </div>
              <p className="mt-2 text-[12px] font-medium text-mut2">{data.leadsUsed.toLocaleString()} / {data.leadsLimit.toLocaleString()} leads this cycle</p>
              <hr className="divider my-5" />
              <dl className="grid gap-3 text-[13px]">
                <div className="flex items-center justify-between"><dt className="text-mut2">Next invoice</dt><dd className="font-semibold">{data.nextInvoice}</dd></div>
                <div className="flex items-center justify-between"><dt className="text-mut2">Payment method</dt><dd className="font-semibold">{data.paymentMethod}</dd></div>
              </dl>
              <button className="btn btn-outline btn-sm mt-5">Change plan</button>
            </>
          )}
        </div>

        {/* Invoices */}
        <div className="card xl:col-span-3">
          <div className="border-b border-line px-6 py-4">
            <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">Invoices</h2>
          </div>
          <div className="tbl-wrap">
            <table className="tbl min-w-[520px]">
              <thead>
                <tr><th>Invoice</th><th>Date</th><th>Amount</th><th>Status</th></tr>
              </thead>
              <tbody>
                {isLoading || !data
                  ? Array.from({ length: 3 }).map((_, i) => <tr key={i}><td colSpan={4}><div className="skeleton h-6" /></td></tr>)
                  : data.invoices.map((invoice) => (
                      <tr key={invoice.id}>
                        <td className="mono text-[12px] font-semibold">{invoice.id}</td>
                        <td className="text-mut1">{invoice.date}</td>
                        <td className="font-semibold">{invoice.amount}</td>
                        <td><StatusBadge status={invoice.status} /></td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
