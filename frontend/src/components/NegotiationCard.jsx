import { useState } from "react";

export default function NegotiationCard({ script, unavailable }) {
  const [copied, setCopied] = useState(false);

  if (unavailable) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <h2 className="text-base font-semibold text-slate-100">
          Negotiation Message
        </h2>
        <p className="mt-2 text-xs text-amber-300/90">
          Negotiation message unavailable this run — core audit results are unaffected.
        </p>
      </section>
    );
  }

  if (!script) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(script);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-100">
          Negotiation Message
        </h2>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p className="whitespace-pre-line text-sm leading-relaxed text-slate-300">
        {script}
      </p>
    </section>
  );
}
