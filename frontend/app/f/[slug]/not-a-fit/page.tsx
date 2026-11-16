"use client";

export default function NotAFitPage() {
  function downloadChecklist() {
    const content = [
      "Calforads — Free ads checklist",
      "",
      "1. Name one offer and one audience per ad set — no ‘everyone’ targeting.",
      "2. Ask budget, timeline and need before anyone reaches your calendar.",
      "3. Send only qualified bookings to Meta as conversions.",
      "4. Review cost per qualified booking weekly — not cost per click.",
      "5. Disqualified leads are data too: record them, never optimize for them.",
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "calforads-ads-checklist.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-app px-4 py-12 text-center">
      <div className="flex items-center gap-2.5">
        <span className="block h-6 w-6 rounded-[7px] bg-ink" aria-hidden="true" />
        <span className="text-[17px] font-extrabold tracking-[-0.03em]">Brandlane Agency</span>
      </div>

      <main className="card mt-6 w-full max-w-[520px] rounded-[20px] p-8 sm:p-10">
        <span className="badge badge-amber">Not a fit right now</span>
        <h1 className="mt-5 text-[30px] font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-[36px]">Thanks for your interest.</h1>
        <p className="mx-auto mt-3 max-w-[46ch] text-[13px] leading-6 text-mut2">
          Based on your answers, our done-for-you service is not the right match at this stage. Here is something that can help you get started.
        </p>
        <button className="btn btn-primary btn-lg mt-6" onClick={downloadChecklist}>
          Download the free ads checklist
        </button>
      </main>
    </div>
  );
}
