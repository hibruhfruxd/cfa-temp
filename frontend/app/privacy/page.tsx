import type { Metadata } from "next";
import PublicNav from "@/components/PublicNav";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How Calforads handles your data.",
};

export default function PrivacyPage() {
  return (
    <div className="bg-app">
      <PublicNav />
      <main className="mx-auto max-w-[760px] px-5 py-16 sm:px-6">
        <p className="label">Legal</p>
        <h1 className="mt-3 text-[40px] font-extrabold leading-[1.05] tracking-[-0.035em]">Privacy</h1>
        <p className="mt-4 text-[15px] leading-7 text-mut1">
          Calforads stores the answers prospects submit so you can see qualification outcomes. Each client workspace keeps its data separate. Disqualified leads are recorded for reporting and are excluded from qualified conversion events. Replace this placeholder with your reviewed policy before launch.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
