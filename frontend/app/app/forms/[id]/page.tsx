"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { useForm, useTestRules, useSaveForm } from "@/lib/hooks";
import PageHeader from "@/components/PageHeader";
import type { Question, Rule, RuleOutcome } from "@/lib/mock";

const tabs = ["Questions", "Rules", "Theme", "Preview", "Publish"] as const;
type Tab = (typeof tabs)[number];

const operators = ["is at least", "is within", "equals", "is between", "is not"];

const outcomePill: Record<RuleOutcome, { cls: string; label: string }> = {
  qualified: { cls: "badge-green", label: "Qualified: show calendar" },
  review: { cls: "badge-amber", label: "Review: show message" },
  disqualified: { cls: "badge-red", label: "Disqualified: not a fit page" },
};

function SortableQuestionRow({
  question,
  onChange,
  onRemove,
}: {
  question: Question;
  onChange: (id: string, label: string) => void;
  onRemove: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: question.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`flex items-center gap-3 rounded-[12px] border border-line bg-white p-3 ${isDragging ? "z-10 shadow-pop" : ""}`}
    >
      <button className="cursor-grab touch-none text-mut3 hover:text-ink" aria-label={`Reorder ${question.label}`} {...attributes} {...listeners}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01" strokeWidth="2.6" /></svg>
      </button>
      <div className="min-w-0 flex-1">
        <input
          className="w-full bg-transparent text-[13px] font-semibold outline-none focus:underline"
          value={question.label}
          onChange={(e) => onChange(question.id, e.target.value)}
          aria-label="Question label"
        />
        <p className="text-[11px] font-medium text-mut3">{question.type}{question.options?.length ? ` · ${question.options.length} options` : ""}</p>
      </div>
      <button className="text-mut4 hover:text-redtx" aria-label={`Remove ${question.label}`} onClick={() => onRemove(question.id)}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
    </div>
  );
}

function RuleCard({
  rule,
  questions,
  onChange,
}: {
  rule: Rule;
  questions: Question[];
  onChange: (rule: Rule) => void;
}) {
  const pill = outcomePill[rule.outcome];
  const firstJoin = rule.conditions[0]?.join ?? "AND";

  function updateCondition(id: string, patch: Partial<Rule["conditions"][number]>) {
    onChange({ ...rule, conditions: rule.conditions.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  }
  function addCondition() {
    const join = firstJoin;
    onChange({
      ...rule,
      conditions: [
        ...rule.conditions,
        { id: `c${Date.now()}`, join, questionId: questions[0]?.id ?? "q_budget", operator: "equals", value: "" },
      ],
    });
  }
  function removeCondition(id: string) {
    onChange({ ...rule, conditions: rule.conditions.filter((c) => c.id !== id) });
  }
  function toggleJoin(id: string) {
    const current = rule.conditions.find((c) => c.id === id);
    updateCondition(id, { join: current?.join === "AND" ? "OR" : "AND" });
  }

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-extrabold tracking-[-0.02em]">{rule.name}</h3>
        <span className="badge badge-gray">Priority {rule.priority}</span>
      </div>

      <div className="mt-4 rounded-[14px] bg-fill2 p-3.5">
        <div className="grid gap-2.5">
          {rule.conditions.map((condition, index) => (
            <div key={condition.id} className="flex items-center gap-2">
              {index === 0 ? (
                <span className="w-11 flex-none text-center text-[11px] font-bold uppercase tracking-[0.06em] text-mut2">If</span>
              ) : (
                <button
                  className="w-11 flex-none rounded-md bg-indbg px-1 py-1.5 text-center text-[11px] font-bold uppercase tracking-[0.06em] text-indtx transition-colors hover:bg-[#d3d9fb]"
                  onClick={() => toggleJoin(condition.id)}
                  title="Click to switch AND / OR"
                  aria-label={`Join operator ${condition.join}, click to toggle`}
                >
                  {condition.join}
                </button>
              )}
              <div className="grid min-w-0 flex-1 grid-cols-[1.1fr_1fr_1fr] gap-2">
                <select
                  className="input !px-2.5 !py-2.5 text-[12px]"
                  value={condition.questionId}
                  onChange={(e) => updateCondition(condition.id, { questionId: e.target.value })}
                  aria-label="Question"
                >
                  {questions.map((q) => <option key={q.id} value={q.id}>{q.label}</option>)}
                </select>
                <select
                  className="input !px-2.5 !py-2.5 text-[12px]"
                  value={condition.operator}
                  onChange={(e) => updateCondition(condition.id, { operator: e.target.value })}
                  aria-label="Operator"
                >
                  {operators.map((op) => <option key={op} value={op}>{op}</option>)}
                </select>
                <input
                  className="input !px-2.5 !py-2.5 text-[12px] font-semibold"
                  value={condition.value}
                  onChange={(e) => updateCondition(condition.id, { value: e.target.value })}
                  aria-label="Value"
                />
              </div>
              <button className="flex-none text-mut4 hover:text-redtx" aria-label="Remove condition" onClick={() => removeCondition(condition.id)}>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
              </button>
            </div>
          ))}
        </div>
        <button className="mt-2.5 text-[12px] font-semibold text-mut1 hover:text-ink" onClick={addCondition}>+ Add condition</button>
      </div>

      <div className="mt-3 flex items-center gap-2.5 border-b border-line pb-4">
        <span className="text-[12px] font-bold text-mut1">Then</span>
        <span className={`badge ${pill.cls}`}>{pill.label}</span>
      </div>
    </div>
  );
}

function FormEditorClient() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "agency-discovery";
  const { data, isLoading, isError, refetch } = useForm(id);
  const testRules = useTestRules(id);
  const saveForm = useSaveForm(id);

  const [tab, setTab] = useState<Tab>("Rules");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [budget, setBudget] = useState("Budget: 35,000");
  const [timeline, setTimeline] = useState("Within 30 days");
  const [need, setNeed] = useState("Need service: Yes");
  const [result, setResult] = useState<{ outcome: RuleOutcome; message: string } | null>({
    outcome: "qualified",
    message: "Matched Rule 1 (priority 1)",
  });
  const [secondsSinceSave, setSecondsSinceSave] = useState(2);
  const autosave = secondsSinceSave <= 2 ? "Draft saved just now" : `Draft saved ${secondsSinceSave} seconds ago`;
  const [publishOpen, setPublishOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState<"Black" | "Emerald" | "Indigo">("Black");

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  const [initialized, setInitialized] = useState(false);
  if (data && !initialized) {
    setQuestions(data.questions);
    setRules(data.rules);
    setSecondsSinceSave(2);
    setInitialized(true);
  }

  useEffect(() => {
    const t = window.setInterval(() => setSecondsSinceSave((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, []);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setQuestions((prev) => {
      const oldIndex = prev.findIndex((q) => q.id === active.id);
      const newIndex = prev.findIndex((q) => q.id === over.id);
      const next = arrayMove(prev, oldIndex, newIndex);
      setSecondsSinceSave(0);
      saveForm.mutate({ questions: next });
      return next;
    });
  }

  const publicUrl = `https://calforads.com/f/${data?.slug ?? id}`;

  if (isError) {
    return (
      <div className="card p-6 text-center">
        <p className="text-[14px] font-semibold">Couldn’t load this form.</p>
        <button className="btn btn-outline btn-sm mt-3" onClick={() => refetch()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <PageHeader
        title={data?.name ?? "Form editor"}
        subtitle={isLoading ? "Loading…" : autosave}
        actions={
          <>
            <button className="btn btn-outline" onClick={() => setTab("Preview")}>Preview</button>
            <button className="btn btn-primary" onClick={() => setPublishOpen(true)}>Publish</button>
          </>
        }
      />

      {/* Tabs */}
      <div className="border-b border-line" role="tablist" aria-label="Form editor sections">
        {tabs.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {isLoading || !data ? (
        <div className="grid gap-5 xl:grid-cols-5">
          <div className="card h-[420px] skeleton xl:col-span-3" />
          <div className="card h-[420px] skeleton xl:col-span-2" />
        </div>
      ) : (
        <>
          {/* RULES TAB */}
          {tab === "Rules" && (
            <div className="grid items-start gap-5 xl:grid-cols-5">
              <div className="grid gap-5 xl:col-span-3">
                {rules.map((rule) => (
                  <RuleCard
                    key={rule.id}
                    rule={rule}
                    questions={questions}
                    onChange={(next) => {
                      setRules((prev) => prev.map((r) => (r.id === next.id ? next : r)));
                      setSecondsSinceSave(0);
                      saveForm.mutate({ rules: rules.map((r) => (r.id === next.id ? next : r)) });
                    }}
                  />
                ))}
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <span className="text-[13px] font-medium text-mut2">Default: everyone else</span>
                  <span className="badge badge-red">{outcomePill.disqualified.label}</span>
                </div>
              </div>

              <div className="grid gap-5 xl:col-span-2">
                {/* Test rules */}
                <div className="card p-5">
                  <h3 className="text-[15px] font-extrabold tracking-[-0.02em]">Test rules</h3>
                  <p className="mt-0.5 text-[12px] text-mut2">Try sample answers. Runs on the server.</p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <input className="input text-[12.5px]" value={budget} onChange={(e) => setBudget(e.target.value)} aria-label="Sample budget" />
                    <input className="input text-[12.5px]" value={timeline} onChange={(e) => setTimeline(e.target.value)} aria-label="Sample timeline" />
                  </div>
                  <input className="input mt-2 text-[12.5px]" value={need} onChange={(e) => setNeed(e.target.value)} aria-label="Sample need" />
                  <button
                    className="btn btn-primary btn-sm mt-3"
                    disabled={testRules.isPending}
                    onClick={() => {
                      const num = (s: string) => s.replace(/[^0-9,]/g, "");
                      testRules.mutate(
                        { budget: num(budget), timeline: timeline.replace(/^Within /, "within "), need: need.split(":")[1]?.trim() ?? need },
                        { onSuccess: (res) => setResult({ outcome: res.outcome, message: res.message }) },
                      );
                    }}
                  >
                    {testRules.isPending ? "Running…" : "Run test"}
                  </button>
                  {result && (
                    <div
                      className="mt-3 rounded-[12px] px-4 py-3"
                      style={{
                        background: result.outcome === "qualified" ? "var(--color-greenbg)" : result.outcome === "review" ? "var(--color-amberbg)" : "var(--color-redbg)",
                      }}
                      role="status"
                    >
                      <p className={`text-[13px] font-bold ${result.outcome === "qualified" ? "text-greentx" : result.outcome === "review" ? "text-amberx" : "text-redtx"}`}>
                        {result.outcome === "qualified" ? "Qualified" : result.outcome === "review" ? "Review" : "Not a fit"}
                      </p>
                      <p className={`text-[12px] ${result.outcome === "qualified" ? "text-greentx/80" : result.outcome === "review" ? "text-amberx/80" : "text-redtx/80"}`}>{result.message}</p>
                    </div>
                  )}
                </div>

                {/* Questions summary */}
                <div className="card p-5">
                  <h3 className="text-[15px] font-extrabold tracking-[-0.02em]">Questions ({questions.length})</h3>
                  <ul className="mt-3 grid">
                    {questions.map((q) => (
                      <li key={q.id} className="flex items-center gap-3 border-b border-line py-3 last:border-0">
                        <span className="text-mut3" aria-hidden="true">
                          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M9 6h.01M9 12h.01M9 18h.01M15 6h.01M15 12h.01M15 18h.01" strokeWidth="2.4" /></svg>
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{q.label}</span>
                        <span className="badge badge-gray flex-none">{q.type}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* QUESTIONS TAB */}
          {tab === "Questions" && (
            <div className="max-w-[720px]">
              <p className="text-[13px] text-mut2">Drag to reorder. Changes save automatically.</p>
              <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd} modifiers={[restrictToVerticalAxis]}>
                <SortableContext items={questions.map((q) => q.id)} strategy={verticalListSortingStrategy}>
                  <div className="mt-3 grid gap-2.5">
                    {questions.map((q) => (
                      <SortableQuestionRow
                        key={q.id}
                        question={q}
                        onChange={(qid, label) => {
                          setQuestions((prev) => prev.map((x) => (x.id === qid ? { ...x, label } : x)));
                          setSecondsSinceSave(0);
                          saveForm.mutate({ questions: questions.map((x) => (x.id === qid ? { ...x, label } : x)) });
                        }}
                        onRemove={(qid) => {
                          setQuestions((prev) => prev.filter((x) => x.id !== qid));
                          setSecondsSinceSave(0);
                          saveForm.mutate({ questions: questions.filter((x) => x.id !== qid) });
                        }}
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
              <button
                className="btn btn-outline btn-sm mt-3"
                onClick={() => {
                  const created: Question = { id: `q_${Date.now()}`, label: "Untitled question", type: "Short text" };
                  setQuestions((prev) => [...prev, created]);
                  setSecondsSinceSave(0);
                  saveForm.mutate({ questions: [...questions, created] });
                }}
              >
                + Add question
              </button>
            </div>
          )}

          {/* THEME TAB */}
          {tab === "Theme" && (
            <div className="max-w-[720px]">
              <div className="card p-6">
                <h3 className="text-[15px] font-extrabold tracking-[-0.02em]">Accent</h3>
                <div className="mt-3 flex gap-3">
                  {([
                    { name: "Black", swatch: "#111111" },
                    { name: "Emerald", swatch: "#16a34a" },
                    { name: "Indigo", swatch: "#4338ca" },
                  ] as const).map((option) => (
                    <button
                      key={option.name}
                      onClick={() => setTheme(option.name)}
                      aria-pressed={theme === option.name}
                      className={`flex items-center gap-2 rounded-[12px] border px-4 py-2.5 text-[13px] font-semibold ${theme === option.name ? "border-ink bg-fill2" : "border-inputline bg-white"}`}
                    >
                      <span className="h-5 w-5 rounded-full" style={{ background: option.swatch }} aria-hidden="true" />
                      {option.name}
                    </button>
                  ))}
                </div>
                <h3 className="mt-6 text-[15px] font-extrabold tracking-[-0.02em]">Corner style</h3>
                <div className="mt-3 flex gap-3">
                  {["Rounded", "Soft", "Square"].map((corner) => (
                    <button key={corner} className="rounded-[12px] border border-inputline bg-white px-4 py-2.5 text-[13px] font-semibold hover:border-ink">{corner}</button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* PREVIEW TAB */}
          {tab === "Preview" && (
            <div className="mx-auto w-full max-w-[560px]">
              <div className="card overflow-hidden">
                <div className="flex items-center gap-2 border-b border-line bg-fill2 px-4 py-2.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-inputline" />
                  <span className="h-2.5 w-2.5 rounded-full bg-inputline" />
                  <span className="mono ml-2 truncate text-[11px] text-mut2">{publicUrl}</span>
                </div>
                <div className="bg-app p-6">
                  <div className="flex items-center justify-between">
                    <p className="text-[14px] font-extrabold">Brandlane Agency</p>
                    <p className="text-[11px] font-medium text-mut3">Question 1 of {questions.length}</p>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-fill"><div className="h-full w-1/3 rounded-full bg-ink" /></div>
                  <h4 className="mt-5 text-[22px] font-extrabold leading-tight tracking-[-0.03em]">{questions[0]?.label ?? "Question"}?</h4>
                  <p className="mt-1 text-[12px] text-mut2">This helps us see if we are a good fit.</p>
                  <div className="mt-4 grid gap-2">
                    {(questions[0]?.options ?? ["Option A", "Option B"]).map((opt, i) => (
                      <div key={i} className="rounded-[10px] border border-inputline bg-white px-4 py-3 text-[13px] font-medium"><span className="mr-3 font-bold">{String.fromCharCode(65 + i)}</span>{opt}</div>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="text-[12px] font-medium text-mut3">Back</span>
                    <span className="btn btn-primary btn-sm">Continue <span className="opacity-60">press Enter</span></span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PUBLISH TAB */}
          {tab === "Publish" && (
            <div className="max-w-[720px]">
              <div className="card p-6">
                <h3 className="text-[15px] font-extrabold tracking-[-0.02em]">Your form is live</h3>
                <p className="mt-1 text-[12px] text-mut2">Share this link in your ads and funnels.</p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input className="input mono flex-1" readOnly value={publicUrl} aria-label="Public form URL" />
                  <button className="btn btn-primary" onClick={() => { navigator.clipboard?.writeText(publicUrl); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }}>
                    {copied ? "Copied!" : "Copy link"}
                  </button>
                </div>
                <ul className="mt-5 grid gap-2.5 text-[13px] font-medium text-mut1">
                  {["Form published and reachable", "Rules run server-side on every submit", "Calendar only shows to qualified leads"].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <svg viewBox="0 0 24 24" className="h-4 w-4 flex-none text-green" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4.5 12.5l5 5L19.5 6" /></svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </>
      )}

      {/* Publish dialog */}
      {publishOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Publish form">
          <div className="absolute inset-0 bg-black/45" onClick={() => setPublishOpen(false)} aria-hidden="true" />
          <div className="card relative w-full max-w-[440px] p-6 shadow-pop">
            <h3 className="text-[17px] font-extrabold tracking-[-0.02em]">Publish form?</h3>
            <p className="mt-1.5 text-[13px] leading-6 text-mut2">Your changes go live immediately at this link:</p>
            <div className="mono mt-3 truncate rounded-[10px] border border-line bg-fill2 px-3 py-2.5 text-[12px]">{publicUrl}</div>
            <div className="mt-4 flex gap-2">
              <button className="btn btn-primary flex-1" onClick={() => { navigator.clipboard?.writeText(publicUrl); setCopied(true); window.setTimeout(() => setCopied(false), 1800); }}>
                {copied ? "Copied!" : "Copy link"}
              </button>
              <button className="btn btn-outline flex-1" onClick={() => setPublishOpen(false)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-app" />}>
      <FormEditorClient />
    </Suspense>
  );
}
