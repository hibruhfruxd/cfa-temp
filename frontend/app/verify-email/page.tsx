"use client";

import Link from "next/link";
import { useState } from "react";
import Logo from "@/components/Logo";

export default function VerifyEmailPage() {
  const [resent, setResent] = useState(false);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app px-4 py-12">
      <Link href="/" aria-label="Calforads home"><Logo markClass="w-6 h-6 rounded-[8px]" className="[&_span:last-child]:text-[20px]" /></Link>
      <div className="card mt-6 w-full max-w-[420px] rounded-[18px] p-8 text-center shadow-card">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-greenbg text-greentx" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7l8 6 8-6" /><rect x="3" y="5" width="18" height="14" rx="2.5" /></svg>
        </span>
        <h1 className="mt-5 text-[26px] font-extrabold tracking-[-0.03em]">Verify your email.</h1>
        <p className="mt-2 text-[13px] leading-6 text-mut2">
          We sent a verification link to your work email. Click it to activate your workspace and start building your first funnel.
        </p>
        <button
          className="btn btn-outline btn-lg mt-6 w-full"
          onClick={() => setResent(true)}
          disabled={resent}
        >
          {resent ? "Link sent — check your inbox" : "Resend verification email"}
        </button>
        <Link href="/app" className="btn btn-primary btn-lg mt-3 w-full">Continue to workspace</Link>
      </div>
    </div>
  );
}
