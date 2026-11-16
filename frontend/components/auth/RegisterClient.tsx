"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { api, ApiError } from "@/lib/api";
import { setSessionCookie } from "@/lib/auth";
import Logo from "@/components/Logo";

const schema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name"),
  workspace: z.string().trim().min(2, "Enter a workspace name"),
  email: z.string().trim().min(1, "Enter your work email").email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type FormValues = z.infer<typeof schema>;

function passwordStrength(password: string): { pct: number; label: string; color: string } {
  if (!password) return { pct: 0, label: "", color: "#e8e8e8" };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (password.length >= 12) score += 1;
  if (/[A-Z]/.test(password) || /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  if (score <= 2) return { pct: 33, label: "Weak password", color: "#b91c1c" };
  if (score <= 4) return { pct: 66, label: "Good password", color: "#b45309" };
  return { pct: 100, label: "Strong password", color: "#16a34a" };
}

export default function RegisterClient() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", workspace: "", email: "", password: "" },
  });
  const strength = passwordStrength(watch("password"));

  async function onSubmit(values: FormValues) {
    setServerError("");
    try {
      await api.register(values);
      setSessionCookie();
      router.push("/verify-email");
    } catch (error) {
      setServerError(error instanceof ApiError ? error.message : "Something went wrong. Try again.");
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: form */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 xl:px-24">
        <Link href="/" aria-label="Calforads home" className="w-fit"><Logo markClass="w-6 h-6 rounded-[8px]" className="[&_span:last-child]:text-[20px]" /></Link>

        <h1 className="mt-10 text-[36px] font-extrabold leading-[1.06] tracking-[-0.035em] sm:text-[42px]">
          Qualify first.<br />Book only the right people.
        </h1>
        <p className="mt-2 text-[13px] font-medium text-mut2">Free plan. No card needed.</p>

        <form className="mt-8 grid max-w-[460px] gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="fullName">Full name</label>
              <input id="fullName" className="input" placeholder="Atharva Bhargava" autoComplete="name" {...register("fullName")} />
              <span className="err">{errors.fullName?.message}</span>
            </div>
            <div>
              <label className="field-label" htmlFor="workspace">Workspace</label>
              <input id="workspace" className="input" placeholder="Nexara Works" autoComplete="organization" {...register("workspace")} />
              <span className="err">{errors.workspace?.message}</span>
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="email">Work email</label>
            <input id="email" type="email" autoComplete="email" className="input" placeholder="you@agency.com" {...register("email")} />
            <span className="err">{errors.email?.message}</span>
          </div>
          <div>
            <label className="field-label" htmlFor="password">Password</label>
            <input id="password" type="password" autoComplete="new-password" className="input" placeholder="••••••••••" {...register("password")} />
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-fill" role="progressbar" aria-label="Password strength" aria-valuenow={strength.pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full transition-all duration-300" style={{ width: `${strength.pct}%`, background: strength.color }} />
            </div>
            <span className="mt-1 block text-[12px] font-medium text-mut2">{strength.label}</span>
            <span className="err">{errors.password?.message}</span>
          </div>

          {serverError && <p className="rounded-[10px] bg-redbg px-3.5 py-2.5 text-[12.5px] font-medium text-redtx" role="alert">{serverError}</p>}

          <button type="submit" className="btn btn-primary btn-lg w-full" disabled={isSubmitting}>
            {isSubmitting ? "Creating workspace…" : "Create workspace"}
          </button>
        </form>

        <p className="mt-5 max-w-[460px] text-[12px] leading-5 text-mut3">
          We will send a verification email. By signing up you accept the{" "}
          <Link href="/terms" className="font-semibold text-mut1 hover:underline">Terms</Link> and{" "}
          <Link href="/privacy" className="font-semibold text-mut1 hover:underline">Privacy Policy</Link>.
        </p>

        <p className="mt-6 text-[13px] text-mut2">
          Already have a workspace?{" "}
          <Link href="/login" className="font-bold text-ink hover:underline">Log in</Link>
        </p>
      </div>

      {/* Right: dark stats panel */}
      <div className="hidden flex-col justify-center bg-[#0d0d0d] px-16 lg:flex xl:px-24">
        <p className="label text-[10px] !text-[#8a8a8a]">This week, in one workspace</p>
        <div className="mt-5 w-full max-w-[440px] rounded-[20px] border border-white/[0.06] bg-[#161616] p-7">
          <div className="flex items-center justify-between">
            <p className="text-[13px] font-medium text-[#a5a5a5]">Cost per qualified booking</p>
            <span className="badge" style={{ background: "#17351f", color: "#4ade80" }}>-31%</span>
          </div>
          <p className="mt-4 text-[56px] font-extrabold leading-none tracking-[-0.04em] text-white">Rs 618</p>
          <hr className="my-6 border-white/[0.08]" />
          <dl className="grid gap-4 text-[13px]">
            <div className="flex items-center justify-between">
              <dt className="text-[#a5a5a5]">Ad visitors</dt>
              <dd className="font-bold text-white">4,100</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#a5a5a5]">Qualified</dt>
              <dd className="font-bold text-[#4ade80]">28%</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#a5a5a5]">Qualified bookings</dt>
              <dd className="font-bold text-[#4ade80]">22%</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
