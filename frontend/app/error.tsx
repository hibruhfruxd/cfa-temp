"use client";

import { useEffect } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app px-4 text-center">
      <Logo />
      <p className="label mt-10">500</p>
      <h1 className="mt-3 text-[36px] font-extrabold tracking-[-0.035em] sm:text-[48px]">Something broke on our side.</h1>
      <p className="mt-3 max-w-[46ch] text-[14px] leading-6 text-mut2">
        We have been notified. Try again, or head back home.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button className="btn btn-primary btn-lg" onClick={reset}>Try again</button>
        <Link href="/" className="btn btn-outline btn-lg">Back to home</Link>
      </div>
    </div>
  );
}
