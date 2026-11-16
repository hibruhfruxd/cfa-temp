"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { captureTracking, getStoredTracking, storeNextStep } from "@/lib/tracking";

const LETTERS = ["A", "B", "C", "D"];

function PublicFormClient() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["public-form", slug],
    queryFn: () => api.getPublicForm(slug),
  });

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const continueRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    captureTracking();
  }, []);

  const question = data?.questions[step];
  const total = data?.questions.length ?? 3;

  const answerKey = useMemo(() => {
    if (!data) return [];
    return ["q_budget", "q_timeline", "q_need"];
  }, [data]);

  const currentKey = answerKey[step];
  const currentAnswer = currentKey ? answers[currentKey] : undefined;
  const isAnswered = Boolean(currentAnswer);

  const select = useCallback((key: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }, []);

  async function submit() {
    if (!data || submitting) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const result = await api.submitForm(data.slug, answers, getStoredTracking());
      storeNextStep(result.next_step);
      if (result.next_step === "show_calendar") {
        router.push(`/f/${data.slug}/book`);
      } else if (result.next_step === "show_not_a_fit") {
        router.push(`/f/${data.slug}/not-a-fit`);
      } else {
        setReviewMessage(true);
      }
    } catch {
      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const advance = useCallback(() => {
    if (!data) return;
    if (step < data.questions.length - 1) {
      setStep((s) => s + 1);
      return;
    }
    void submit();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, step, answers]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;
      const target = e.target as HTMLElement;
      const isOption = target.closest("[data-option]");
      if (isOption) {
        // Enter after a selection means "continue" — pick up where the click left off.
        if (isAnswered) {
          e.preventDefault();
          advance();
        }
        return;
      }
      if (target.tagName === "BUTTON") return; // native activation handles it
      if (isAnswered) {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isAnswered, advance]);

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-app px-4 text-center">
        <p className="text-[16px] font-bold">This form couldn’t be loaded.</p>
        <button className="btn btn-primary btn-sm mt-4" onClick={() => refetch()}>Retry</button>
      </div>
    );
  }

  if (reviewMessage) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-app px-4 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-indbg px-3.5 py-1.5 text-[12px] font-bold text-indtx">Under review</span>
        <h1 className="mt-5 text-[32px] font-extrabold tracking-[-0.035em]">Thanks — we’re reviewing your fit.</h1>
        <p className="mt-3 max-w-[46ch] text-[14px] leading-6 text-mut2">
          We read every application personally. If we’re a fit, you’ll get an email within one business day with next steps.
        </p>
      </div>
    );
  }

  const progress = data ? ((step + (isAnswered ? 1 : 0)) / data.questions.length) * 100 : 0;

  return (
    <div className="flex min-h-screen flex-col bg-app px-4 py-6 sm:py-10">
      <div className="mx-auto w-full max-w-[760px]">
        {/* Brand row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="block h-6 w-6 rounded-[7px] bg-ink" aria-hidden="true" />
            <span className="text-[17px] font-extrabold tracking-[-0.03em]">{data?.brand ?? "Brandlane Agency"}</span>
          </div>
          <p className="text-[12px] font-medium text-mut3">Question {step + 1} of {total}</p>
        </div>

        {/* Progress */}
        <div className="mt-3 h-[5px] overflow-hidden rounded-full bg-fill" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label="Form progress">
          <div className="h-full rounded-full bg-ink transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>

        {/* Question */}
        {isLoading || !data || !question ? (
          <div className="mt-12 grid gap-4">
            <div className="skeleton h-10 w-3/4" />
            <div className="skeleton h-14" />
            <div className="skeleton h-14" />
            <div className="skeleton h-14" />
          </div>
        ) : (
          <main className="mt-12 sm:mt-16">
            <h1 className="text-[30px] font-extrabold leading-[1.08] tracking-[-0.035em] sm:text-[40px]">{question.label}</h1>
            <p className="mt-2 text-[13px] font-medium text-mut2">{question.sub}</p>

            <div className="mt-7 grid gap-2.5" role="radiogroup" aria-label={question.label}>
              {question.options.map((option, i) => {
                const selected = currentAnswer === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    data-option
                    onClick={() => {
                      select(currentKey, option);
                      continueRef.current?.focus();
                    }}
                    className={`flex w-full items-center gap-4 rounded-[12px] border px-5 py-4 text-left text-[14px] font-semibold transition-colors ${
                      selected ? "border-ink bg-ink text-white" : "border-inputline bg-white hover:border-ink"
                    }`}
                  >
                    <span className={`text-[13px] font-bold ${selected ? "text-white/60" : "text-mut3"}`}>{LETTERS[i]}</span>
                    {option}
                  </button>
                );
              })}
            </div>

            {submitError && <p className="mt-3 text-[12px] font-medium text-redtx" role="alert">{submitError}</p>}

            <div className="mt-8 flex items-center justify-between">
              {step > 0 ? (
                <button className="text-[13px] font-medium text-mut2 hover:text-ink" onClick={() => setStep((s) => Math.max(0, s - 1))}>
                  Back
                </button>
              ) : (
                <span />
              )}
              <button
                ref={continueRef}
                className="btn btn-primary btn-lg !rounded-full"
                disabled={!isAnswered || submitting}
                onClick={advance}
              >
                {step === total - 1 ? (submitting ? "Submitting…" : "Submit") : "Continue"}
                <span className="font-normal opacity-50">press Enter</span>
              </button>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-app" />}>
      <PublicFormClient />
    </Suspense>
  );
}
