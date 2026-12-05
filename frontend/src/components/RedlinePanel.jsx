import { useState } from "react";

export default function RedlinePanel({ redlines }) {
  const [copiedIdx, setCopiedIdx] = useState(null);

  if (!redlines || redlines.length === 0) {
    return null;
  }

  const handleCopy = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      setCopiedIdx(null);
    }
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <h2 className="mb-4 text-base font-semibold text-slate-100">
        Suggested Fair Redlines ({redlines.length})
      </h2>
      <div className="space-y-4">
        {redlines.map((item, idx) => (
          <div
            key={idx}
            className="grid gap-4 rounded-lg border border-slate-800 bg-slate-950/70 p-4 md:grid-cols-2"
          >
            <div>
              <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-rose-400">
                Original Clause
              </p>
              <p className="text-sm leading-relaxed text-slate-300">
                {item.original_clause}
              </p>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Suggested Fair Replacement
                </p>
                <button
                  type="button"
                  onClick={() => handleCopy(item.suggested_replacement, idx)}
                  className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
                >
                  {copiedIdx === idx ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="text-sm leading-relaxed text-slate-200">
                {item.suggested_replacement}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
