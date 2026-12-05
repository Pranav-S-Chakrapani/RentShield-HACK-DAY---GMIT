export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Methodology &amp; Legal Grounding
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          How RentShield scores tenancy risk using Karnataka statutory law.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-sm">
        <h2 className="font-display text-lg font-semibold text-indigo-700">
          Karnataka Legal Grounding
        </h2>
        <p className="text-sm leading-relaxed text-slate-700">
          Karnataka has <strong>not</strong> adopted the Model Tenancy Act, 2021,
          and has <strong>no statutory cap</strong> on residential security
          deposits. RentShield benchmarks agreements against the{" "}
          <strong>Karnataka Rent Act, 1999</strong> (Sections 7, 8, 9, 11, 12,
          15, 16, 17, 25, 26, 27, 28, 46) and{" "}
          <strong>Transfer of Property Act, 1882</strong> (Section 106).
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-sm">
        <h2 className="font-display text-lg font-semibold text-slate-900">
          Deterministic Risk Scoring Formula
        </h2>
        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
            <p className="font-pixel text-base font-bold text-rose-700">HIGH = +20</p>
            <p className="mt-1 text-xs text-slate-700">
              One-sided eviction outside Section 27 grounds or unilateral exit power.
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="font-pixel text-base font-bold text-amber-700">MEDIUM = +10</p>
            <p className="mt-1 text-xs text-slate-700">
              Missing deposit-return timeline, unfair deduction process, unequal notice.
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="font-pixel text-base font-bold text-emerald-700">LOW = +5</p>
            <p className="mt-1 text-xs text-slate-700">
              High-but-conventional deposit awareness, unclear escalation terms.
            </p>
          </div>
        </div>
        <p className="text-xs text-slate-500">
          Total score is capped at 100: 0–20 Low, 21–45 Moderate, 46–70 High, 71–100 Critical.
        </p>
      </div>
    </div>
  );
}
