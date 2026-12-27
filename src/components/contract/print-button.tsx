"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center justify-center rounded-[2px] border border-espresso px-5 py-3 text-[0.8125rem] uppercase tracking-[0.16em] text-espresso transition-colors hover:bg-espresso hover:text-ivory"
    >
      Print or save as PDF
    </button>
  );
}
