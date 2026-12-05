import { useState } from "react";
import UploadPanel from "./components/UploadPanel";
import RiskScoreCard from "./components/RiskScoreCard";
import ClauseTable from "./components/ClauseTable";
import RedlinePanel from "./components/RedlinePanel";
import NegotiationCard from "./components/NegotiationCard";
import MoveInCertificate from "./components/MoveInCertificate";

// Assumption: Backend runs locally on port 8000 during development
const API_URL = "http://localhost:8000/api/audit";

export default function App() {
  const [agreementText, setAgreementText] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [inputMode, setInputMode] = useState("text");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRunAudit = async () => {
    setLoading(true);
    setError("");
    try {
      let response;
      if (inputMode === "pdf" && pdfFile) {
        const formData = new FormData();
        formData.append("agreement_file", pdfFile);
        response = await fetch(API_URL, {
          method: "POST",
          body: formData,
        });
      } else {
        response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ agreement_text: agreementText }),
        });
      }
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Server error (${response.status})`);
      }
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Failed to audit agreement.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <header className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            RentShield
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Rental agreement &amp; tenancy risk reader for Indian tenants
          </p>
        </header>

        <div className="space-y-6">
          <UploadPanel
            agreementText={agreementText}
            setAgreementText={setAgreementText}
            pdfFile={pdfFile}
            setPdfFile={setPdfFile}
            mode={inputMode}
            setMode={setInputMode}
            onRunAudit={handleRunAudit}
            loading={loading}
          />

          {error && (
            <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
              {error}
            </div>
          )}

          {result && (
            <div className="space-y-6">
              <RiskScoreCard
                riskScore={result.risk_score}
                riskLabel={result.risk_label}
                summaryEn={result.summary_en || result.summary}
                summaryKn={result.summary_kn}
                actionItemsEn={result.action_items_en}
                actionItemsKn={result.action_items_kn}
              />

              <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <h2 className="mb-3 text-base font-semibold text-slate-100">
                  Extracted Key Terms
                </h2>
                <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                  {Object.entries(result.extracted_terms || {}).map(
                    ([key, value]) => (
                      <div
                        key={key}
                        className="rounded-lg border border-slate-800 bg-slate-950/60 p-3"
                      >
                        <dt className="text-xs font-semibold uppercase text-slate-400">
                          {key.replace("_", " ")}
                        </dt>
                        <dd className="mt-1 text-slate-200">{value}</dd>
                      </div>
                    )
                  )}
                </dl>
              </section>

              <ClauseTable flaggedClauses={result.flagged_clauses} />
              {(result.partial_failure || []).includes("redlines") && (
                <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                  Redline suggestions unavailable this run — core audit results are unaffected.
                </div>
              )}
              <RedlinePanel redlines={result.redlines} />
              <NegotiationCard
                script={result.negotiation_script}
                unavailable={(result.partial_failure || []).includes("negotiation_script")}
              />
            </div>
          )}

          <MoveInCertificate auditResult={result} />
        </div>
      </div>
    </div>
  );
}
