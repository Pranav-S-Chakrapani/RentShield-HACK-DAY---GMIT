import { useState } from "react";
import { useNavigate } from "react-router-dom";
import UploadPanel from "../components/UploadPanel";

const API_URL = "http://localhost:8000/api/audit";

export default function AuditPage({ setLatestAudit }) {
  const navigate = useNavigate();
  const [agreementText, setAgreementText] = useState("");
  const [pdfFile, setPdfFile] = useState(null);
  const [inputMode, setInputMode] = useState("text");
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
      setLatestAudit(data);
      navigate("/dashboard", { state: { auditResult: data } });
    } catch (err) {
      setError(err.message || "Failed to audit agreement.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">
          Audit Your Rental Agreement
        </h1>
        <p className="mt-1 text-sm text-slate-400">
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
        onRunAudit={handleRunAudit}
        loading={loading}
      />

      {error && (
        <div className="rounded-xl border border-[#ff2d95]/50 bg-[#ff2d95]/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      )}
    </div>
  );
}
