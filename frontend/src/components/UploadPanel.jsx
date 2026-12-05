import { useState } from "react";

export default function UploadPanel({
  agreementText,
  setAgreementText,
  pdfFile,
  setPdfFile,
  mode,
  setMode,
  jurisdiction = "karnataka",
  setJurisdiction,
  onRunAudit,
  loading,
}) {
  const [localMode, setLocalMode] = useState(mode || "text");
  const activeMode = mode || localMode;
  const switchMode = setMode || setLocalMode;

  const canRun =
    !loading &&
    (activeMode === "pdf" ? Boolean(pdfFile) : Boolean(agreementText.trim()));

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => switchMode("text")}
            className={`rounded-md px-3 py-1.5 font-medium transition ${
              activeMode === "text"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Paste Text
          </button>
          <button
            type="button"
            onClick={() => switchMode("pdf")}
            className={`rounded-md px-3 py-1.5 font-medium transition ${
              activeMode === "pdf"
                ? "bg-indigo-600 text-white shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Upload PDF
          </button>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="jurisdiction-select" className="text-xs font-medium text-slate-600">
            Jurisdiction:
          </label>
          <select
            id="jurisdiction-select"
            value={jurisdiction}
            onChange={(e) => setJurisdiction && setJurisdiction(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none"
          >
            <option value="karnataka">Karnataka</option>
            <option value="maharashtra">Maharashtra</option>
          </select>
        </div>
      </div>

      {activeMode === "text" ? (
        <textarea
          id="agreement-input"
          rows={10}
          value={agreementText}
          onChange={(e) => setAgreementText(e.target.value)}
          placeholder="Paste your residential rental agreement clauses here..."
          className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
      ) : (
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
          <p className="text-sm text-slate-700">
            {pdfFile ? `Selected: ${pdfFile.name}` : "Select a rental agreement PDF"}
          </p>
          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
            className="mt-3 text-xs text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
          />
        </div>
      )}

      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onRunAudit}
          disabled={!canRun}
          className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Auditing Agreement..." : "Run Audit"}
        </button>
      </div>
    </section>
  );
}
