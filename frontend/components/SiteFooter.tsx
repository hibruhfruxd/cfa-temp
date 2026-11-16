import Link from "next/link";
import Logo from "./Logo";

const columns: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Forms", href: "/#product" },
      { label: "Rules", href: "/#product" },
      { label: "Booking", href: "/#product" },
      { label: "Analytics", href: "/#product" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "Agencies", href: "/#solutions" },
      { label: "Coaches", href: "/#solutions" },
      { label: "Clinics", href: "/#solutions" },
      { label: "Real estate", href: "/#solutions" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Docs", href: "/docs" },
      { label: "Meta setup guide", href: "/docs#meta" },
      { label: "Pricing", href: "/pricing" },
      { label: "Book a demo", href: "/register" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Contact", href: "mailto:hello@calforads.com" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-line/70 bg-app">
      <div className="mx-auto max-w-[1120px] px-5 sm:px-6">
        <div className="grid gap-10 py-12 sm:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[28ch] text-[13px] leading-6 text-mut1">
              Built for appointment-based businesses that advertise.
            </p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-[12px] font-bold text-ink">{col.title}</p>
              <ul className="mt-3 grid gap-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-[13px] text-mut1 hover:text-ink">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div aria-hidden="true" className="relative overflow-hidden">
          <span className="block translate-y-[22%] text-center text-[clamp(96px,17.5vw,240px)] font-extrabold leading-[0.8] tracking-[-0.055em] text-[#ededed] select-none">
            calforads
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 py-5 text-[12px] text-mut3">
          <p>© 2026 Calforads. All rights reserved.</p>
          <p>Made in India</p>
        </div>
      </div>
    </footer>
  );
}
