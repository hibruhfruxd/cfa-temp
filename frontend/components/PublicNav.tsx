"use client";

import Link from "next/link";
import { useState } from "react";
import Logo from "./Logo";

const links = [
  { label: "Product", href: "/#product" },
  { label: "How it works", href: "/#how" },
  { label: "Solutions", href: "/#solutions" },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" },
];

export default function PublicNav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-30 border-b border-line/70 bg-[rgba(250,250,250,0.85)] backdrop-blur-md" aria-label="Main navigation">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center gap-6 px-5 sm:h-[68px] sm:px-6">
        <Link href="/" aria-label="Calforads home"><Logo /></Link>
        <div className="ml-4 hidden items-center gap-7 text-[13px] font-medium text-mut1 lg:flex">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="hover:text-ink">{link.label}</Link>
          ))}
        </div>
        <div className="ml-auto hidden items-center gap-4 sm:flex">
          <Link href="/login" className="text-[13px] font-semibold text-ink hover:underline">Log in</Link>
          <Link href="/register" className="btn btn-primary">Get started free</Link>
        </div>
        <button
          className="ml-auto rounded-[10px] border border-line p-2 sm:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
      </div>
      {open && (
        <div className="border-t border-line bg-app px-5 py-4 sm:hidden">
          <div className="grid gap-1 text-[14px] font-medium text-ink">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2.5 hover:bg-fill2" onClick={() => setOpen(false)}>{link.label}</Link>
            ))}
            <hr className="divider my-2" />
            <Link href="/login" className="rounded-lg px-3 py-2.5 hover:bg-fill2">Log in</Link>
            <Link href="/register" className="btn btn-primary mt-1 w-full">Get started free</Link>
          </div>
        </div>
      )}
    </nav>
  );
}
