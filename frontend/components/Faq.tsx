"use client";

import { useState } from "react";

export interface FaqItem {
  question: string;
  answer: string;
}

export default function Faq({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<boolean[]>(() => items.map(() => true));

  return (
    <div className="mx-auto max-w-[880px]">
      {items.map((item, i) => {
        const isOpen = open[i];
        const panelId = `faq-panel-${i}`;
        return (
          <div key={i} className="border-b border-line py-5">
            <button
              className="flex w-full items-center justify-between gap-6 text-left"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen((prev) => prev.map((v, j) => (j === i ? !v : v)))}
            >
              <span className="text-[16px] font-bold tracking-[-0.02em] sm:text-[17px]">
                {item.question}
              </span>
              <span
                aria-hidden="true"
                className={`text-[20px] font-light leading-none text-mut2 transition-transform duration-200 ${isOpen ? "rotate-45" : ""}`}
              >
                +
              </span>
            </button>
            {isOpen && (
              <p id={panelId} className="mt-3 max-w-[62ch] text-[14px] leading-6 text-mut1">
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
