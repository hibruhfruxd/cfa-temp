"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { setSessionCookie } from "@/lib/auth";
import Logo from "@/components/Logo";

const schema = z.object({
  email: z.string().trim().min(1, "Enter your work email").email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type FormValues = z.infer<typeof schema>;

export default function LoginClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });

  function continueWithGoogle() {
    document.cookie = "cfa_session=mock; path=/; max-age=604800; samesite=lax";
    router.push("/app");
  }

  async function onSubmit(values: FormValues) {
    setServerError("");
    try {
      await api.login(values.email, values.password);
      setSessionCookie();
      router.push(searchParams.get("next") ?? "/app");
    } catch (error) {
      setServerError(error instanceof ApiError ? error.message : "Something went wrong. Try again.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app px-4 py-12">
      <Link href="/" aria-label="Calforads home"><Logo markClass="w-6 h-6 rounded-[8px]" className="[&_span:last-child]:text-[20px]" /></Link>

      <div className="card mt-6 w-full max-w-[445px] rounded-[18px] p-7 shadow-card sm:p-8">
        <h1 className="text-[26px] font-extrabold leading-tight tracking-[-0.03em]">Welcome back.</h1>
        <p className="mt-1.5 text-[13px] text-mut2">Log in to your qualification workspace.</p>

        <form className="mt-6 grid gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label className="field-label" htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" placeholder="you@agency.com" className="input" {...register("email")} />
            <span className="err">{errors.email?.message}</span>
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <label className="field-label" htmlFor="password">Password</label>
              <Link href="/forgot-password" className="text-[12px] font-semibold text-ink hover:underline">Forgot?</Link>
            </div>
            <input id="password" type="password" autoComplete="current-password" placeholder="••••••••••" className="input" {...register("password")} />
            <span className="err">{errors.password?.message}</span>
          </div>

          {serverError && <p className="rounded-[10px] bg-redbg px-3.5 py-2.5 text-[12.5px] font-medium text-redtx" role="alert">{serverError}</p>}

          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={isSubmitting}>
            {isSubmitting ? "Logging in…" : "Log in"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-4" aria-hidden="true">
          <hr className="divider flex-1" />
          <span className="text-[12px] text-mut4">or</span>
          <hr className="divider flex-1" />
        </div>

        <button type="button" className="btn btn-outline btn-lg w-full" onClick={continueWithGoogle}>Continue with Google</button>
      </div>

      <p className="mt-6 text-[13px] text-mut2">
        New here?{" "}
        <Link href="/register" className="font-bold text-ink hover:underline">Start qualifying leads</Link>
      </p>
    </div>
  );
}
