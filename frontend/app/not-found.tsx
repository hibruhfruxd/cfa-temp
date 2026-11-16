import Link from "next/link";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app px-4 text-center">
      <Logo />
      <p className="label mt-10">404</p>
      <h1 className="mt-3 text-[36px] font-extrabold tracking-[-0.035em] sm:text-[48px]">This page doesn’t exist.</h1>
      <p className="mt-3 max-w-[42ch] text-[14px] leading-6 text-mut2">
        The link may be old or the page may have moved. Check the address, or head back home.
      </p>
      <Link href="/" className="btn btn-primary btn-lg mt-7">Back to home</Link>
    </div>
  );
}
