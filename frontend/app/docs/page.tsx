import type { Metadata } from "next";
import Link from "next/link";
import PublicNav from "@/components/PublicNav";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Docs",
  description: "Everything you need to launch a Calforads qualification funnel: forms, rules, Meta and calendar setup, and event verification.",
};

const sections = [
  {
    id: "create-form",
    title: "1. Create a form",
    body: "Add questions for budget, timeline and need. Use conditional logic to ask follow-ups only when they matter.",
  },
  {
    id: "rules",
    title: "2. Set qualification rules",
    body: "Combine conditions with AND/OR. People who pass reach your calendar; everyone else sees your alternative page.",
  },
  {
    id: "meta",
    title: "3. Connect Meta and your calendar",
    body: "Add your Pixel and Conversions API credentials, then connect Google Calendar. Booked meetings only create a QualifiedBooking event after the booking is confirmed and the lead is qualified.",
  },
  {
    id: "verify",
    title: "4. Verify events",
    body: "Each qualified booking sends a QualifiedBooking event with a unique event ID for deduplication between Pixel and Conversions API.",
  },
];

export default function DocsPage() {
  return (
    <div className="bg-app">
      <PublicNav />
      <main className="mx-auto max-w-[760px] px-5 py-16 sm:px-6">
        <p className="label">Docs</p>
        <h1 className="mt-3 text-[40px] font-extrabold leading-[1.05] tracking-[-0.035em] sm:text-[52px]">Documentation</h1>
        <p className="mt-3 text-[15px] text-mut2">Everything you need to launch a qualification funnel.</p>
        <div className="mt-10 grid gap-6">
          {sections.map((section) => (
            <section key={section.id} id={section.id} className="card scroll-mt-24 p-6">
              <h2 className="text-[18px] font-extrabold tracking-[-0.02em]">{section.title}</h2>
              <p className="mt-2 text-[14px] leading-6 text-mut1">{section.body}</p>
            </section>
          ))}
        </div>
        <div className="card mt-6 border-dashed p-6">
          <h2 className="text-[16px] font-extrabold">Free guide</h2>
          <p className="mt-1.5 text-[13px] leading-6 text-mut2">Not ready yet? Start with one form and 50 leads a month on the Free plan.</p>
          <Link href="/register" className="btn btn-primary btn-sm mt-4">Start free</Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
