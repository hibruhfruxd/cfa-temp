"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import Logo from "@/components/Logo";

const schema = z.object({
  email: z.string().trim().min(1, "Enter your email").email("Enter a valid email"),
});
type FormValues = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState("");
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { email: "" } });

  async function onSubmit(values: FormValues) {
    setServerError("");
    try {
      await api.requestPasswordReset(values.email);
      setSentTo(values.email);
    } catch (error) {
      setServerError(error instanceof ApiError ? error.message : "Something went wrong. Try again.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app px-4 py-12">
      <Link href="/" aria-label="Calforads home"><Logo markClass="w-6 h-6 rounded-[8px]" className="[&_span:last-child]:text-[20px]" /></Link>
      <div className="card mt-6 w-full max-w-[420px] rounded-[18px] p-7 shadow-card sm:p-8">
        {sentTo ? (
          <>
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-greenbg text-greentx" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7l8 6 8-6" /><rect x="3" y="5" width="18" height="14" rx="2.5" /></svg>
            </span>
            <h1 className="mt-4 text-[24px] font-extrabold tracking-[-0.03em]">Check your inbox.</h1>
            <p className="mt-1.5 text-[13px] leading-6 text-mut2">
              If an account exists for <b>{sentTo}</b>, we have sent a reset link. It expires in 30 minutes.
            </p>
            <Link href="/login" className="btn btn-primary btn-lg mt-6 w-full">Back to log in</Link>
          </>
        ) : (
          <>
            <h1 className="text-[26px] font-extrabold tracking-[-0.03em]">Reset your password.</h1>
            <p className="mt-1.5 text-[13px] text-mut2">Enter your work email and we will send you a reset link.</p>
            <form className="mt-6 grid gap-3" onSubmit={handleSubmit(onSubmit)} noValidate>
              <div>
                <label className="field-label" htmlFor="email">Email</label>
                <input id="email" type="email" autoComplete="email" className="input" placeholder="you@agency.com" {...register("email")} />
                <span className="err">{errors.email?.message}</span>
              </div>
              {serverError && <p className="rounded-[10px] bg-redbg px-3.5 py-2.5 text-[12.5px] font-medium text-redtx" role="alert">{serverError}</p>}
              <button type="submit" className="btn btn-primary btn-lg w-full" disabled={isSubmitting}>
                {isSubmitting ? "Sending…" : "Send reset link"}
              </button>
            </form>
            <p className="mt-5 text-center text-[12px] text-mut2">
              Remembered it?{" "}
              <Link href="/login" className="font-semibold text-ink hover:underline">Log in</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
