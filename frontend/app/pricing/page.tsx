import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Start free. Upgrade when qualified bookings start paying for themselves. Free, Starter, Growth and Agency plans.",
};

const plans = [
  { name: "Free", price: "Rs 0", per: "/month", features: ["1 form", "50 leads / month", "1 event type", "Basic analytics"], cta: "Start free", ctaStyle: "btn-outline", highlight: false, badge: null as string | null },
  { name: "Starter", price: "Rs 799", per: "/month", features: ["Unlimited forms", "500 leads / month", "1 calendar", "Meta Pixel + CAPI"], cta: "Choose Starter", ctaStyle: "btn-outline", highlight: false, badge: null },
  { name: "Growth", price: "Rs 1,999", per: "/month", features: ["2,500 leads / month", "3 calendars", "Campaign analytics", "Delivery dashboard"], cta: "Choose Growth", ctaStyle: "btn-primary", highlight: true, badge: "Popular" },
  { name: "Agency", price: "Rs 4,999", per: "/month", features: ["Client workspaces", "Team roles", "Per-client tracking", "Priority support"], cta: "Choose Agency", ctaStyle: "btn-outline", highlight: false, badge: null },
];

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-app">
      <div className="mx-auto w-full max-w-[1120px] px-5 pt-6 sm:px-6">
        <Link href="/" aria-label="Calforads home"><Logo /></Link>
      </div>
      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col items-center justify-center px-5 py-16 text-center sm:px-6">
        <p className="label">Pricing</p>
        <h1 className="mt-4 max-w-[700px] text-[38px] font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-[52px]">
          Pay for qualified bookings,<br />not calendar clutter.
        </h1>

        <div className="mt-14 grid w-full gap-4 text-left sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {plans.map((plan) => (
            <div key={plan.name} className={plan.highlight ? "relative rounded-card border-2 border-ink bg-white p-6 shadow-pop" : "card p-6"}>
              {plan.badge && <span className="absolute right-5 top-5 badge badge-gray">{plan.badge}</span>}
              <h2 className="text-[15px] font-bold">{plan.name}</h2>
              <p className="mt-3"><span className="text-[32px] font-extrabold tracking-[-0.04em]">{plan.price}</span><span className="text-[12px] font-medium text-mut3">{plan.per}</span></p>
              <hr className="divider my-5" />
              <ul className="grid gap-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-[12.5px] font-medium text-mut1">
                    <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 flex-none text-green" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 13l4.5 4.5L19 8" /></svg>
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/register" className={`btn mt-6 w-full ${plan.ctaStyle}`}>{plan.cta}</Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
