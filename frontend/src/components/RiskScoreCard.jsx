import { useState } from "react";

const LABEL_STYLES = {
  Low: "text-emerald-400 border-emerald-500/40 bg-emerald-500/10",
  Moderate: "text-amber-400 border-amber-500/40 bg-amber-500/10",
  High: "text-orange-400 border-orange-500/40 bg-orange-500/10",
  Critical: "text-rose-400 border-rose-500/40 bg-rose-500/10",
};

export default function RiskScoreCard({
  riskScore,
  riskLabel,
  summaryEn,
  summaryKn,
  actionItemsEn = [],
  actionItemsKn = [],
}) {
  const [lang, setLang] = useState("en");
  const style = LABEL_STYLES[riskLabel] || LABEL_STYLES.Moderate;
  const summary = lang === "kn" && summaryKn ? summaryKn : summaryEn;
  const actionItems = lang === "kn" && actionItemsKn.length > 0 ? actionItemsKn : actionItemsEn;

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Overall Tenancy Risk Score
          </p>
          <div className="mt-1 flex items-baseline gap-3">
            <span className={`text-5xl font-bold ${style.split(" ")[0]}`}>
              {riskScore}
            </span>
            <span className="text-sm text-slate-400">/ 100</span>
          </div>
        </div>
        <div className="flex items-center gap-3 self-start">
          <div className="inline-flex rounded-lg border border-slate-700 bg-slate-950 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                lang === "en" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang("kn")}
              className={`rounded-md px-2.5 py-1 font-medium transition ${
                lang === "kn" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              ಕನ್ನಡ
            </button>
          </div>
          <span
            className={`inline-flex items-center rounded-full border px-3.5 py-1 text-sm font-semibold ${style}`}
          >
            {riskLabel} Risk
          </span>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-slate-300">{summary}</p>

      {actionItems.length > 0 && (
        <div className="mt-4 border-t border-slate-800 pt-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            {lang === "kn" ? "ಪ್ರಮುಖ ಕ್ರಮಗಳು" : "Top Action Items"}
          </p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-300">
            {actionItems.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
