const SEVERITY_BADGES = {
  high: "bg-rose-500/15 text-rose-300 border-rose-500/40",
  medium: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  low: "bg-sky-500/15 text-sky-300 border-sky-500/40",
};

export default function ClauseTable({ flaggedClauses }) {
  if (!flaggedClauses || flaggedClauses.length === 0) {
    return (
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <h2 className="text-base font-semibold text-slate-100">
          Flagged Clauses
        </h2>
        <p className="mt-2 text-sm text-slate-400">
          No risky or tenant-unfavorable clauses were flagged.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <h2 className="mb-4 text-base font-semibold text-slate-100">
        Flagged Clauses ({flaggedClauses.length})
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
              <th className="py-2.5 pr-4">Severity</th>
              <th className="py-2.5 pr-4">Clause</th>
              <th className="py-2.5 pr-4">Issue</th>
              <th className="py-2.5">Law Reference</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {flaggedClauses.map((item, idx) => {
              const badge =
                SEVERITY_BADGES[item.severity] || SEVERITY_BADGES.medium;
              return (
                <tr key={idx} className="align-top">
                  <td className="py-3 pr-4">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase ${badge}`}
                    >
                      {item.severity}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-slate-200">{item.clause}</td>
                  <td className="py-3 pr-4 text-slate-300">{item.issue}</td>
                  <td className="py-3 text-slate-400">{item.law_reference}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
