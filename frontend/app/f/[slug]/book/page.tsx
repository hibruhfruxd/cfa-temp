"use client";

import { Suspense, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { buildMonthGrid, formatDayHeading } from "@/lib/calendar";

const weekdayLabels = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

function BookingCalendarClient() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { data, isLoading } = useQuery({
    queryKey: ["booking-page", slug],
    queryFn: () => api.getBookingPage(slug),
  });

  const [monthOffset, setMonthOffset] = useState(0);
  const [selectedISO, setSelectedISO] = useState<string | null>(null);
  const [selectedSlot, setSelectedSlot] = useState("12:30");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const nextStep = useSyncExternalStore(
    () => () => {},
    () => sessionStorage.getItem("cfa_next_step"),
    () => null,
  );
  const allowed = nextStep === "show_calendar";

  // Only qualified leads may reach the calendar.
  useEffect(() => {
    if (nextStep !== null && nextStep !== "show_calendar") {
      router.replace(`/f/${slug}/not-a-fit`);
    }
  }, [router, slug, nextStep]);

  const baseMonth = 10; // November 2026 per design
  const baseYear = 2026;
  const view = useMemo(() => {
    const d = new Date(baseYear, baseMonth + monthOffset, 1);
    return { year: d.getFullYear(), monthIndex: d.getMonth() };
  }, [monthOffset]);

  const weeks = useMemo(
    () => (data ? buildMonthGrid(view.year, view.monthIndex, data.blockedDates) : []),
    [data, view],
  );

  const firstAvailableISO = useMemo(
    () => weeks.flat().find((cell) => !cell.disabled && cell.iso)?.iso ?? null,
    [weeks],
  );
  const effectiveISO = selectedISO ?? firstAvailableISO;

  const monthLabel = useMemo(
    () => new Date(view.year, view.monthIndex, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" }),
    [view],
  );

  async function confirm() {
    if (!effectiveISO) {
      setError("Pick a date first.");
      return;
    }
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(trimmedEmail)) {
      setError("Enter your name and a valid email so we can send the invite.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const result = await api.createBooking(slug, { date: effectiveISO, time: selectedSlot, email: trimmedEmail });
      sessionStorage.removeItem("cfa_next_step");
      router.push(`/book/${result.id}`);
    } catch {
      setError("Couldn’t confirm the booking. Please try again.");
      setSubmitting(false);
    }
  }

  if (nextStep !== null && !allowed) {
    return <div className="min-h-screen bg-app" />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-app px-4 py-8">
      <div className="card w-full max-w-[1020px] overflow-hidden">
        <div className="grid md:grid-cols-[280px_1fr_240px]">
          {/* Left: meeting summary */}
          <div className="border-b border-line p-6 sm:p-8 md:border-b-0 md:border-r">
            <span className="badge badge-green">You qualified</span>
            <h1 className="mt-4 text-[28px] font-extrabold leading-[1.1] tracking-[-0.035em]">{data?.meeting ?? "Discovery call"}</h1>
            <dl className="mt-5 grid gap-2.5 text-[13px] text-mut1">
              <p>{data?.durationMin ?? 30} min</p>
              <p>{data?.location ?? "Google Meet"}</p>
              <p className="leading-5">with {data?.with ?? "Atharva, Brandlane Agency"}</p>
            </dl>
            <div className="mt-6 grid gap-2.5 border-t border-line pt-5">
              <label className="field-label" htmlFor="booker-name">Your name</label>
              <input id="booker-name" className="input" placeholder="Riya Sharma" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
              <label className="field-label mt-1" htmlFor="booker-email">Work email</label>
              <input id="booker-email" type="email" className="input" placeholder="riya@brandlane.in" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
          </div>

          {/* Middle: calendar */}
          <div className="border-b border-line p-6 sm:p-8 md:border-b-0 md:border-r">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-extrabold tracking-[-0.02em]">{monthLabel}</h2>
              <div className="flex gap-1.5">
                <button className="btn btn-outline btn-sm !px-2.5" aria-label="Previous month" onClick={() => setMonthOffset((v) => Math.max(0, v - 1))}>
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
                </button>
                <button className="btn btn-outline btn-sm !px-2.5" aria-label="Next month" onClick={() => setMonthOffset((v) => Math.min(2, v + 1))}>
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
                </button>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
              {weekdayLabels.map((label) => (
                <span key={label} className="pb-1 text-[10px] font-bold tracking-[0.08em] text-mut3">{label}</span>
              ))}
              {weeks.flat().map((cell, i) => {
                if (!cell.day) return <span key={`blank-${i}`} aria-hidden="true" />;
                const selected = cell.iso === effectiveISO;
                return (
                  <button
                    key={cell.iso}
                    disabled={cell.disabled}
                    onClick={() => setSelectedISO(cell.iso)}
                    aria-pressed={selected}
                    aria-label={cell.disabled ? undefined : `Select ${cell.iso}`}
                    className={`flex h-11 items-center justify-center rounded-[10px] text-[13px] font-semibold transition-colors ${
                      selected
                        ? "bg-ink text-white"
                        : cell.disabled
                          ? "cursor-default text-[#c9c9c9]"
                          : "bg-fill2 text-ink hover:bg-fill"
                    }`}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: slots */}
          <div className="p-6 sm:p-7">
            <h3 className="text-[15px] font-extrabold tracking-[-0.02em]">{effectiveISO ? formatDayHeading(effectiveISO) : "Pick a date"}</h3>
            <p className="mt-0.5 text-[11px] font-medium text-mut3">{data?.timezone ?? "India Standard Time"}</p>
            <div className="mt-4 grid gap-2" role="radiogroup" aria-label="Available start times">
              {isLoading || !data
                ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="skeleton h-12" />)
                : data.slots.map((slot) => {
                    const selected = slot === selectedSlot;
                    return (
                      <button
                        key={slot}
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setSelectedSlot(slot)}
                        className={`rounded-[11px] border px-4 py-3.5 text-[13px] font-semibold transition-colors ${
                          selected ? "border-ink bg-ink text-white" : "border-inputline bg-white hover:border-ink"
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
            </div>
            {error && <p className="mt-3 text-[12px] font-medium text-redtx" role="alert">{error}</p>}
            <button className="btn btn-primary btn-lg mt-4 w-full" onClick={confirm} disabled={submitting || isLoading}>
              {submitting ? "Booking…" : "Confirm booking"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-app" />}>
      <BookingCalendarClient />
    </Suspense>
  );
}
