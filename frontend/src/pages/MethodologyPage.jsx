export default function MethodologyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">
          Methodology &amp; Legal Grounding
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          How RentShield scores tenancy risk using Karnataka statutory law.
        </p>
      </div>

      <div className="chrome-border rounded-2xl bg-slate-900/75 p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#00e5ff]">
          Karnataka Legal Grounding
        </h2>
        <p className="text-sm leading-relaxed text-slate-300">
          Karnataka has <strong>not</strong> adopted the Model Tenancy Act, 2021,
          and has <strong>no statutory cap</strong> on residential security
          deposits. RentShield benchmarks agreements against the{" "}
          <strong>Karnataka Rent Act, 1999</strong> (Sections 7, 8, 9, 11, 12,
          15, 16, 17, 25, 26, 27, 28, 46) and{" "}
          <strong>Transfer of Property Act, 1882</strong> (Section 106).
        </p>
      </div>

      <div className="chrome-border rounded-2xl bg-slate-900/75 p-6 space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#c6ff00]">
          Deterministic Risk Scoring Formula
        </h2>
        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <div className="rounded-xl border border-[#ff2d95]/40 bg-[#ff2d95]/10 p-4">
            <p className="font-pixel text-xl text-[#ff2d95]">HIGH = +20</p>
            <p className="mt-1 text-xs text-slate-300">
              One-sided eviction outside Section 27 grounds or unilateral exit power.
            </p>
          </div>
          <div className="rounded-xl border border-[#ffd23f]/40 bg-[#ffd23f]/10 p-4">
            <p className="font-pixel text-xl text-[#ffd23f]">MEDIUM = +10</p>
            <p className="mt-1 text-xs text-slate-300">
              Missing deposit-return timeline, unfair deduction process, unequal notice.
            </p>
          </div>
          <div className="rounded-xl border border-[#c6ff00]/40 bg-[#c6ff00]/10 p-4">
            <p className="font-pixel text-xl text-[#c6ff00]">LOW = +5</p>
            <p className="mt-1 text-xs text-slate-300">
              High-but-conventional deposit awareness, unclear escalation terms.
            </p>
          </div>
        </div>
        <p className="text-xs text-slate-400">
          Total score is capped at 100: 0–20 Low, 21–45 Moderate, 46–70 High, 71–100 Critical.
        </p>
      </div>
    </div>
  );
}
