import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";
import UploadPanel from "../components/UploadPanel";
import { playClickBeep, playErrorChime } from "../utils/soundFx";

const API_URL = `${API_BASE_URL}/api/audit`;
const LOG_STEPS = [
  "[01/03] Extracting rent, deposit, lock-in, notice & maintenance terms...",
  "[02/03] Benchmarking against Karnataka Rent Act, 1999 & TPA Sec 106...",
  "[03/03] Generating fair redlines, Kannada summary & negotiation script...",
];

export default function AuditPage({ setLatestAudit }) {
  const navigate = useNavigate();
  const [agreementText, setAgreementText] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [inputMode, setInputMode] = useState("text");
  const [jurisdiction, setJurisdiction] = useState("karnataka");
  const [loading, setLoading] = useState(false);
  const [logIndex, setLogIndex] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading) {
      setLogIndex(0);
      return undefined;
    }
    const id = setInterval(() => {
      setLogIndex((prev) => (prev < LOG_STEPS.length - 1 ? prev + 1 : prev));
    }, 3500);
    return () => clearInterval(id);
  }, [loading]);

  const handleRunAudit = async () => {
    playClickBeep();
    setLoading(true);
    setError("");
    try {
      let response;
      if (inputMode === "pdf" && pdfFile) {
        const formData = new FormData();
        formData.append("agreement_file", pdfFile);
        formData.append("jurisdiction", jurisdiction);
        response = await fetch(API_URL, {
          method: "POST",
          body: formData,
        });
      } else {
        response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ agreement_text: agreementText, jurisdiction }),
        });
      }
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Server error (${response.status})`);
      }
      const data = await response.json();
      setLatestAudit(data);
      navigate("/dashboard", { state: { auditResult: data } });
    } catch (err) {
      playErrorChime();
      setError(err.message || "Failed to audit agreement.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          Audit Your Rental Agreement
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Paste your lease text or upload a PDF to benchmark against Karnataka
          tenancy law.
        </p>
      </div>

      <UploadPanel
        agreementText={agreementText}
        setAgreementText={setAgreementText}
        pdfFile={pdfFile}
        setPdfFile={setPdfFile}
        mode={inputMode}
        setMode={setInputMode}
        jurisdiction={jurisdiction}
        setJurisdiction={setJurisdiction}
        onRunAudit={handleRunAudit}
        loading={loading}
      />

      {loading && (
        <div className="rounded-xl border border-slate-200 bg-slate-900 p-4 font-pixel text-xs text-emerald-400 space-y-1">
          {LOG_STEPS.slice(0, logIndex + 1).map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}
    </div>
  );
}
