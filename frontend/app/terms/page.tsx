import type { Metadata } from "next";
import PublicNav from "@/components/PublicNav";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Terms",
  description: "Terms of service for the Calforads platform.",
};

export default function TermsPage() {
  return (
    <div className="bg-app">
      <PublicNav />
      <main className="mx-auto max-w-[760px] px-5 py-16 sm:px-6">
        <p className="label">Legal</p>
        <h1 className="mt-3 text-[40px] font-extrabold leading-[1.05] tracking-[-0.035em]">Terms</h1>
        <p className="mt-4 text-[15px] leading-7 text-mut1">
          These placeholder terms describe use of the Calforads service. Replace this text with terms reviewed by your legal advisor before launch.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
