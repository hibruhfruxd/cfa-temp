"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

function BookingConfirmedClient() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["public-booking", id],
    queryFn: () => api.getPublicBooking(id),
  });

  const [cancelled, setCancelled] = useState(false);
  const pixelFiredRef = useRef(false);

  // Fire the Meta Pixel exactly once, only when the API says the booking is
  // confirmed AND qualified. The event_id matches the server-side CAPI event
  // so Meta can deduplicate the two.
  useEffect(() => {
    if (!data || pixelFiredRef.current) return;
    const alreadyFired = sessionStorage.getItem(`cfa_pixel_fired_${data.id}`) === "1";
    if (alreadyFired || data.pixel_status === "fired") {
      pixelFiredRef.current = true;
      return;
    }
    if (data.status !== "confirmed" || !data.qualified) return;

    pixelFiredRef.current = true;
    try {
      window.fbq?.("track", "QualifiedBooking", {}, { eventID: data.event_id });
    } catch {
      // Pixel blocked or absent — server-side CAPI remains the source of truth.
    }
    sessionStorage.setItem(`cfa_pixel_fired_${data.id}`, "1");
    void api.markPixelFired(data.id, data.event_id);
  }, [data]);

  async function cancel() {
    if (!data) return;
    await api.cancelPublicBooking(data.id);
    setCancelled(true);
  }

  function addToCalendar() {
    if (!data) return;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Calforads//Booking//EN",
      "BEGIN:VEVENT",
      `UID:${data.id}@calforads.com`,
      "DTSTAMP:20261118T061500Z",
      "DTSTART:20261118T070000Z",
      "DTEND:20261118T073000Z",
      `SUMMARY:${data.meeting}`,
      "LOCATION:Google Meet",
      `DESCRIPTION:Your meeting with Brandlane Agency. A calendar invite was also sent to ${data.email}.`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "calforads-booking.ics";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-app px-4 py-10">
      <main className="card w-full max-w-[520px] rounded-[20px] p-8 text-center sm:p-10">
        {isError && (
          <>
            <p className="text-[16px] font-bold">Couldn’t load your booking.</p>
            <button className="btn btn-outline btn-sm mt-4" onClick={() => refetch()}>Retry</button>
          </>
        )}

        {isLoading && (
          <div className="grid gap-4 py-4">
            <div className="skeleton mx-auto h-14 w-14 rounded-full" />
            <div className="skeleton mx-auto h-8 w-48" />
            <div className="skeleton h-28" />
          </div>
        )}

        {data && (
          <>
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-greenbg text-greentx" aria-hidden="true">
              <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.5 12.5l5 5L19.5 6" /></svg>
            </span>
            <h1 className="mt-5 text-[30px] font-extrabold leading-[1.08] tracking-[-0.035em]">
              {cancelled ? "Booking cancelled." : "You are booked."}
            </h1>
            <p className="mt-2 text-[13px] leading-6 text-mut2">
              {cancelled
                ? "Your slot has been released. You can book again any time."
                : `A calendar invite is on its way to ${data.email}.`}
            </p>

            <dl className="mt-6 grid gap-3 rounded-[16px] border border-line bg-fill2/50 p-5 text-left text-[13px]">
              {[
                { label: "What", value: data.meeting },
                { label: "When", value: data.when },
                { label: "Where", value: data.location },
              ].map((row) => (
                <div key={row.label} className="grid grid-cols-[56px_1fr] items-baseline gap-4 border-b border-line pb-3 last:border-0 last:pb-0">
                  <dt className="font-medium text-mut3">{row.label}</dt>
                  <dd className="text-right font-semibold">{row.value}</dd>
                </div>
              ))}
            </dl>

            {!cancelled && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                <button className="btn btn-primary" onClick={addToCalendar}>Add to calendar</button>
                <Link href="/f/agency-discovery/book" className="btn btn-outline">Reschedule</Link>
                <button className="btn btn-outline" onClick={cancel}>Cancel</button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-app" />}>
      <BookingConfirmedClient />
    </Suspense>
  );
}
