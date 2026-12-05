export default function UploadPanel({
  agreementText,
  setAgreementText,
  onRunAudit,
  loading,
}) {
  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
      <div className="mb-3 flex items-center justify-between">
        <label
          htmlFor="agreement-input"
          className="text-sm font-medium text-slate-200"
        >
          Paste Rental Agreement Text
        </label>
        <span className="text-xs text-slate-400">
          Plain text paste (Karnataka tenancy law grounding)
        </span>
      </div>
      <textarea
        id="agreement-input"
        rows={10}
        value={agreementText}
        onChange={(e) => setAgreementText(e.target.value)}
        placeholder="Paste your residential rental agreement clauses here..."
        className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-slate-100 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
      />
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onRunAudit}
          disabled={loading || !agreementText.trim()}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Auditing Agreement..." : "Run Audit"}
        </button>
      </div>
    </section>
  );
}
