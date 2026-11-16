import Link from "next/link";
import type { Metadata } from "next";
import Faq from "@/components/Faq";
import PublicNav from "@/components/PublicNav";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Calforads — Book only the people worth meeting.",
  description:
    "Calforads qualifies every lead before they reach your calendar, then tells Meta about the bookings that actually matter. Fewer wasted calls. Better ad optimization.",
};

const useCaseChips = [
  "Marketing agencies",
  "Coaches and consultants",
  "Clinics and wellness",
  "Real estate",
  "Education and coaching",
  "Any business that runs Meta ads",
];

const faqItems = [
  {
    question: "Is this a replacement for my calendar?",
    answer:
      "No. Calforads sits in front of your calendar. It connects to Google Calendar and only shows free slots to qualified leads.",
  },
  {
    question: "Can someone bypass the qualification?",
    answer:
      "No. Rules run on our server and booking requires a signed token that only qualified leads receive.",
  },
  {
    question: "What exactly is sent to Meta?",
    answer:
      "Only a QualifiedBooking event for confirmed bookings from qualified leads, with hashed email and phone, and the same event ID in Pixel and CAPI for deduplication.",
  },
  {
    question: "What happens to disqualified leads?",
    answer:
      "They see a polite page you write, with an optional alternative link. They are still saved in your leads inbox, just never sent as a qualified conversion.",
  },
];

export default function Home() {
  return (
    <div className="bg-app">
      <PublicNav />

      {/* HERO */}
      <header className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(closest-side at 50% -10%, rgba(17,17,17,0.08), transparent 70%)" }}
        />
        <div className="relative mx-auto max-w-[1120px] px-5 pt-16 pb-20 text-center sm:px-6 sm:pt-20">
          <a href="#how" className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-4 text-[12px] font-medium text-ink shadow-card hover:border-inputline">
            <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white">New</span>
            Meta Conversions API, built in
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>

          <h1 className="mx-auto mt-8 max-w-[1050px] text-[44px] font-extrabold leading-[0.98] tracking-[-0.035em] sm:text-[64px] lg:text-[84px]">
            Book only the people<br />worth meeting.
          </h1>
          <p className="mx-auto mt-6 max-w-[640px] text-[17px] leading-7 text-mut1 sm:text-[19px] sm:leading-8">
            Calforads qualifies every lead before they reach your calendar, then tells Meta about the bookings that actually matter. Fewer wasted calls. Better ad optimization.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register" className="btn btn-primary btn-lg">Sign up with Google</Link>
            <Link href="/register" className="btn btn-outline btn-lg">Sign up with email
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
          </div>
          <p className="mt-4 text-[12px] font-medium text-mut3">Free forever. No credit card. Live in about 10 minutes.</p>

          {/* Browser-frame product mock */}
          <div className="relative mx-auto mt-14 max-w-[920px] rounded-frame border border-line bg-white p-3 text-left shadow-pop sm:p-4">
            <div className="flex items-center gap-2 border-b border-line px-2 pb-3">
              <span className="h-3 w-3 rounded-full bg-line" />
              <span className="h-3 w-3 rounded-full bg-line" />
              <span className="h-3 w-3 rounded-full bg-line" />
              <span className="mx-auto rounded-md border border-line bg-fill2 px-6 sm:px-16 py-1.5 text-[11px] font-medium text-mut2">calforads.com/f/agency-discovery</span>
              <span className="h-3 w-3 opacity-0" />
            </div>
            <div className="grid gap-2.5 rounded-card border border-line bg-fill2/60 p-2.5 sm:grid-cols-3 sm:gap-3 sm:p-3">
              {/* Step 1 */}
              <div className="rounded-[14px] border border-line bg-white p-4 sm:p-5">
                <p className="label text-[10px]">Step 1: Qualify</p>
                <p className="mt-1.5 text-[15px] font-extrabold tracking-[-0.02em]">Monthly budget?</p>
                <div className="mt-3 grid gap-2">
                  <div className="rounded-[10px] border border-line px-3 py-2.5 text-[12px] font-medium">Under Rs 10,000</div>
                  <div className="rounded-[10px] border border-line px-3 py-2.5 text-[12px] font-medium">Rs 10,000 - 29,999</div>
                  <div className="rounded-[10px] border border-ink bg-ink px-3 py-2.5 text-[12px] font-semibold text-white">Rs 30,000+</div>
                  <div className="rounded-[10px] border border-line px-3 py-2.5 text-[12px] font-medium text-mut4">Continue <span aria-hidden="true">→</span></div>
                </div>
              </div>
              {/* Step 2 */}
              <div className="rounded-[14px] border border-line bg-white p-4 sm:p-5">
                <p className="label text-[10px]">Step 2: Rules run on our server</p>
                <p className="mt-1.5 text-[15px] font-extrabold tracking-[-0.02em]">Does this lead fit?</p>
                <div className="mt-3 grid gap-2">
                  {["Budget ≥ 30,000", "Timeline within 30 days", "Needs service = Yes"].map((rule) => (
                    <div key={rule} className="flex items-center justify-between gap-2 rounded-[10px] border border-line px-3 py-2.5 text-[12px] font-medium">
                      {rule}
                      <span className="badge badge-green">match</span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="badge badge-green">Qualified</span>
                  <span className="badge badge-amber">Others: polite not-a-fit page</span>
                </div>
              </div>
              {/* Step 3 */}
              <div className="rounded-[14px] border border-line bg-white p-4 sm:p-5">
                <p className="label text-[10px]">Step 3: Book + signal</p>
                <p className="mt-1.5 text-[15px] font-extrabold tracking-[-0.02em]">Pick a time</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <div className="rounded-[10px] border border-line px-3 py-2.5 text-[12px] font-medium">09:30</div>
                  <div className="rounded-[10px] border border-line px-3 py-2.5 text-[12px] font-medium">11:00</div>
                  <div className="rounded-[10px] border border-ink bg-ink px-3 py-2.5 text-[12px] font-semibold text-white">12:30</div>
                  <div className="rounded-[10px] border border-line px-3 py-2.5 text-[12px] font-medium">14:00</div>
                </div>
                <div className="mt-3 rounded-[10px] border border-green/30 bg-greenbg px-3 py-2.5">
                  <p className="flex items-start gap-1.5 text-[12px] font-semibold text-greentx">
                    <svg viewBox="0 0 24 24" className="mt-0.5 h-3.5 w-3.5 flex-none" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 6" /></svg>
                    QualifiedBooking sent to Meta
                  </p>
                  <p className="mt-1 pl-5 text-[11px] font-medium text-greentx/80">event_id cfa_8f2c91 · deduplicated</p>
                </div>
              </div>
            </div>
          </div>

          {/* Use cases */}
          <div id="solutions" className="mt-10 flex flex-wrap items-center justify-center gap-2.5 scroll-mt-24">
            {useCaseChips.map((chip) => (
              <span key={chip} className="rounded-full border border-line bg-white px-4 py-2 text-[12px] font-medium text-mut1">
                {chip}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* PROBLEM */}
      <section id="problem" className="scroll-mt-16 border-t border-line/60 py-20 sm:py-24">
        <div className="mx-auto max-w-[1120px] px-5 text-center sm:px-6">
          <p className="label">The problem</p>
          <h2 className="mx-auto mt-4 max-w-[800px] text-[38px] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[54px]">
            A booking is not<br />always a lead.
          </h2>
          <p className="mx-auto mt-5 max-w-[560px] text-[16px] leading-7 text-mut2">
            Ads bring traffic and calendars accept everyone. Your team ends up on calls with people who cannot afford you, and Meta learns to find more of them.
          </p>

          <div className="mt-12 grid gap-5 text-left md:grid-cols-2">
            {/* Without */}
            <div className="card p-6 sm:p-7">
              <span className="badge badge-amber">Without Calforads</span>
              <h3 className="mt-4 text-[22px] font-extrabold tracking-[-0.025em]">Every booking counts as a win</h3>
              <div className="mt-6 grid gap-4">
                {[
                  { label: "Ad visitors", value: 100, width: 100, color: "bg-ink" },
                  { label: "Booked a call", value: 36, width: 36, color: "bg-ink" },
                  { label: "Actually a fit", value: 9, width: 9, color: "bg-[#b9b9b9]" },
                ].map((row) => (
                  <div key={row.label} className="grid grid-cols-[110px_1fr_32px] items-center gap-3 text-[12px] font-medium text-mut1">
                    <span>{row.label}</span>
                    <div className="h-7 overflow-hidden rounded-md bg-fill">
                      <div className={`h-full rounded-md ${row.color}`} style={{ width: `${row.width}%` }} />
                    </div>
                    <span className="text-right text-[13px] font-bold text-ink">{row.value}</span>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-[12px] leading-5 text-mut3">Meta optimizes for all 36 bookings, including the 27 that were never going to buy.</p>
            </div>
            {/* With */}
            <div className="rounded-card border-2 border-ink bg-white p-6 shadow-card sm:p-7">
              <span className="badge badge-green">With Calforads</span>
              <h3 className="mt-4 text-[22px] font-extrabold tracking-[-0.025em]">Only qualified bookings count</h3>
              <div className="mt-6 grid gap-4">
                {[
                  { label: "Ad visitors", value: 100, width: 100, color: "bg-ink" },
                  { label: "Qualified", value: 25, width: 25, color: "bg-green" },
                  { label: "Qualified bookings", value: 20, width: 20, color: "bg-green" },
                ].map((row) => (
                  <div key={row.label} className="grid grid-cols-[150px_1fr_32px] items-center gap-3 text-[12px] font-medium text-mut1">
                    <span>{row.label}</span>
                    <div className="h-7 overflow-hidden rounded-md bg-fill">
                      <div className={`h-full rounded-md ${row.color}`} style={{ width: `${row.width}%` }} />
                    </div>
                    <span className="text-right text-[13px] font-bold text-ink">{row.value}</span>
                  </div>
                ))}
              </div>
              <p className="mt-5 text-[12px] leading-5 text-mut3">Meta only hears about the 20 that passed your rules. Illustrative example.</p>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="scroll-mt-16 py-20 text-center sm:py-24">
        <div className="mx-auto max-w-[1120px] px-5 sm:px-6">
          <p className="label">How it works</p>
          <h2 className="mt-4 text-[38px] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[54px]">Live in three steps.</h2>
          <p className="mt-4 text-[16px] text-mut2">No code. No developer. Share one link in your ads.</p>

          <div className="mt-12 grid gap-4 text-left sm:grid-cols-3 sm:gap-5">
            {[
              {
                n: 1,
                title: "Build your form",
                body: "Ask about budget, timeline, location or anything that decides if a call is worth having. Add conditional questions.",
              },
              {
                n: 2,
                title: "Set your rules",
                body: "Combine conditions with AND / OR. Qualified leads see your calendar. Everyone else sees a page you control.",
              },
              {
                n: 3,
                title: "Connect Meta",
                body: "Add your Pixel and Conversions API token. Calforads sends one clean QualifiedBooking event per verified booking.",
              },
            ].map((step) => (
              <div key={step.n} className="card p-6 sm:p-7">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[13px] font-bold text-white">{step.n}</span>
                <h3 className="mt-5 text-[20px] font-extrabold tracking-[-0.025em]">{step.title}</h3>
                <p className="mt-2 text-[13px] leading-6 text-mut2">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="product" className="scroll-mt-16 pb-20 sm:pb-24">
        <div className="mx-auto max-w-[1120px] px-5 text-center sm:px-6">
          <p className="label">Features</p>
          <h2 className="mt-4 text-[38px] font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-[54px]">
            Everything between the ad<br />and the meeting.
          </h2>

          <div className="mt-12 grid gap-4 text-left md:grid-cols-5 md:gap-5">
            {/* Qualification forms — large */}
            <div className="card p-6 md:col-span-3 sm:p-8">
              <h3 className="text-[26px] font-extrabold tracking-[-0.03em]">Qualification forms that feel effortless</h3>
              <p className="mt-3 max-w-[52ch] text-[14px] leading-6 text-mut2">One question per screen, themed to your brand, fast on mobile. Captures UTMs, fbclid and Meta cookies automatically.</p>
              <div className="mt-6 grid gap-2.5 sm:grid-cols-3">
                {[
                  { label: "Monthly budget", value: "Rs 30,000+" },
                  { label: "Timeline", value: "Within 30 days" },
                  { label: "Need this service?", value: "Yes" },
                ].map((item) => (
                  <div key={item.label} className="rounded-[12px] border border-line px-4 py-3">
                    <p className="text-[11px] font-medium text-mut3">{item.label}</p>
                    <p className="mt-0.5 text-[13px] font-bold">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Server-side rules */}
            <div className="card p-6 md:col-span-2 sm:p-8">
              <h3 className="text-[22px] font-extrabold tracking-[-0.03em]">Server-side rules</h3>
              <p className="mt-3 text-[13px] leading-6 text-mut2">Decisions happen on the backend, so they cannot be bypassed.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="badge badge-green">Qualified</span>
                <span className="badge badge-amber">Review</span>
                <span className="badge badge-red">Not a fit</span>
              </div>
            </div>

            {/* Smart booking */}
            <div className="card p-6 md:col-span-2 sm:p-8">
              <h3 className="text-[22px] font-extrabold tracking-[-0.03em]">Smart booking</h3>
              <p className="mt-3 text-[13px] leading-6 text-mut2">Google Calendar sync, buffers, minimum notice, timezones.</p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <div className="rounded-[10px] border border-line px-3 py-2.5 text-[12px] font-medium">09:30</div>
                <div className="rounded-[10px] border border-ink bg-ink px-3 py-2.5 text-[12px] font-semibold text-white">12:30</div>
              </div>
            </div>

            {/* Conversion events */}
            <div className="card p-6 md:col-span-3 sm:p-8">
              <h3 className="text-[22px] font-extrabold tracking-[-0.03em]">Conversion events you can verify</h3>
              <p className="mt-3 max-w-[58ch] text-[13px] leading-6 text-mut2">See every event, its Meta delivery status and Pixel status. Failed events retry automatically and can be resent in one click.</p>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-line px-4 py-3">
                <p className="text-[13px]"><span className="font-bold">QualifiedBooking</span> <span className="mono ml-2 text-mut2">cfa_8f2c91</span></p>
                <div className="flex flex-wrap gap-2">
                  <span className="badge badge-green">CAPI sent</span>
                  <span className="badge badge-green">Pixel fired</span>
                  <span className="badge badge-green">Verified</span>
                </div>
              </div>
            </div>

            {/* Cost per qualified booking */}
            <div className="card p-6 md:col-span-2 sm:p-8">
              <h3 className="text-[22px] font-extrabold tracking-[-0.03em]">Cost per qualified booking</h3>
              <p className="mt-3 text-[13px] leading-6 text-mut2">Finally compare campaigns by what matters.</p>
              <div className="mt-5 grid gap-2">
                <div className="flex items-center justify-between rounded-[12px] border border-line px-4 py-3 text-[13px]"><span>Meta Retargeting</span><b>Rs 412</b></div>
                <div className="flex items-center justify-between rounded-[12px] border border-line px-4 py-3 text-[13px]"><span>Meta Broad</span><b>Rs 918</b></div>
              </div>
            </div>

            {/* Agencies */}
            <div className="card p-6 md:col-span-3 sm:p-8">
              <h3 className="text-[22px] font-extrabold tracking-[-0.03em]">Built for agencies</h3>
              <p className="mt-3 text-[13px] leading-6 text-mut2">One workspace, separate client data, tracking and team roles.</p>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="badge badge-gray">Client A</span>
                <span className="badge badge-gray">Client B</span>
                <span className="badge badge-gray">Client C</span>
                <span className="badge badge-indigo">+ 12 more</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* INTEGRATIONS */}
      <section id="integrations" className="scroll-mt-16 py-16 text-center sm:py-20">
        <div className="mx-auto max-w-[1120px] px-5 sm:px-6">
          <p className="label">Integrations</p>
          <h2 className="mt-4 text-[36px] font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-[54px]">
            Keep your ads. Keep your calendar.<br />Add qualification.
          </h2>
          <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
            {[
              { mark: "M", name: "Meta Pixel" },
              { mark: "API", name: "Conversions API" },
              { mark: "G", name: "Google Calendar" },
              { mark: "UTM", name: "UTM attribution" },
            ].map((item) => (
              <div key={item.name} className="card flex items-center gap-3.5 p-5 sm:p-6">
                <span className="flex h-11 w-11 flex-none items-center justify-center rounded-[12px] bg-fill text-[12px] font-bold text-ink">{item.mark}</span>
                <span className="text-[14px] font-bold leading-tight">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="scroll-mt-16 py-16 text-center sm:py-20">
        <div className="mx-auto max-w-[1120px] px-5 sm:px-6">
          <p className="label">Pricing</p>
          <h2 className="mt-4 text-[36px] font-extrabold leading-[1.04] tracking-[-0.035em] sm:text-[54px]">Simple pricing that grows with you.</h2>
          <p className="mt-4 text-[16px] text-mut2">Start free. Upgrade when qualified bookings start paying for it.</p>
          <div className="mt-12 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {[
              { name: "Free", price: "Rs 0", per: "/month", features: ["1 form", "50 leads / month", "1 event type", "Basic analytics"], cta: "Start free", highlight: false, badge: null as string | null },
              { name: "Starter", price: "Rs 799", per: "/month", features: ["Unlimited forms", "500 leads / month", "1 calendar", "Meta Pixel + CAPI"], cta: "Get started", highlight: false, badge: null },
              { name: "Growth", price: "Rs 1,999", per: "/month", features: ["2,500 leads / month", "3 calendars", "Campaign analytics", "Delivery dashboard"], cta: "Get started", highlight: true, badge: "Most popular" },
              { name: "Agency", price: "Rs 4,999", per: "/month", features: ["Client workspaces", "Team roles", "Per-client tracking", "Priority support"], cta: "Get started", highlight: false, badge: null },
            ].map((plan) => (
              <div key={plan.name} className={plan.highlight ? "relative rounded-card border-2 border-ink bg-white p-6 shadow-pop" : "card p-6"}>
                {plan.badge && <span className="absolute right-5 top-5 badge badge-gray">{plan.badge}</span>}
                <h3 className="text-[16px] font-bold">{plan.name}</h3>
                <p className="mt-3"><span className="text-[34px] font-extrabold tracking-[-0.04em]">{plan.price}</span><span className="text-[13px] font-medium text-mut3">{plan.per}</span></p>
                <hr className="divider my-5" />
                <ul className="grid gap-2.5">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-[13px] font-medium text-mut1">
                      <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 flex-none text-green" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 13l4.5 4.5L19 8" /></svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href="/register" className={`btn mt-6 w-full ${plan.highlight ? "btn-primary" : "btn-outline"}`}>{plan.cta}</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-16 pb-20 sm:pb-24">
        <div className="mx-auto max-w-[1120px] px-5 text-center sm:px-6">
          <p className="label">FAQ</p>
          <h2 className="mt-4 text-[38px] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-[54px]">Questions, answered.</h2>
          <div className="mt-12 text-left">
            <Faq items={faqItems} />
          </div>
        </div>
      </section>

      {/* DARK CTA */}
      <section className="mx-auto max-w-[1180px] px-4 pb-16 sm:px-6">
        <div className="rounded-hero bg-ink px-6 py-16 text-center sm:py-20">
          <h2 className="mx-auto max-w-[720px] text-[36px] font-extrabold leading-[1.02] tracking-[-0.035em] text-white sm:text-[56px]">
            Open your first<br />qualification funnel.
          </h2>
          <p className="mx-auto mt-5 max-w-[480px] text-[15px] leading-7 text-white/60">
            Send one Calforads link in your ads. Qualify prospects before they reach your calendar.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register" className="btn btn-white btn-lg">Get started free</Link>
            <Link href="/register" className="btn btn-outline-dark btn-lg">Book a demo</Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
