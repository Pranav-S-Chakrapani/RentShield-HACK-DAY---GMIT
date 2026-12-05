import { useState } from "react";
import { API_BASE_URL } from "../config";

const CERT_URL = `${API_BASE_URL}/api/move-in-certificate`;

export default function MoveInCertificate({ auditResult, onCertificateGenerated }) {
  const [photos, setPhotos] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [propertyAddress, setPropertyAddress] = useState("");
  const [tenantName, setTenantName] = useState("");
  const [includeAudit, setIncludeAudit] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [masterHash, setMasterHash] = useState("");

  const hasName = Boolean(tenantName.trim());
  const hasAddress = Boolean(propertyAddress.trim());
  const hasPhotos = photos.length >= 1 && photos.length <= 10;
  const canGenerate = !loading && hasName && hasAddress && hasPhotos;

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []).slice(0, 10 - photos.length);
    if (incoming.length === 0) return;
    const nextPhotos = [...photos, ...incoming].slice(0, 10);
    setPhotos(nextPhotos);
    setPreviews(nextPhotos.map((file) => URL.createObjectURL(file)));
    setError("");
    setMasterHash("");
  };

  const handleGenerate = async () => {
    if (!canGenerate) return;
    setLoading(true);
    setError("");
    setMasterHash("");
    try {
      const formData = new FormData();
      photos.forEach((file) => formData.append("photos", file));
      formData.append("property_address", propertyAddress.trim());
      formData.append("tenant_name", tenantName.trim());

      if (auditResult && includeAudit) {
        formData.append(
          "audit_summary",
          JSON.stringify({
            risk_score: auditResult.risk_score,
            risk_label: auditResult.risk_label,
            flagged_clauses: auditResult.flagged_clauses || [],
            timestamp: new Date().toISOString(),
          })
        );
      }

      const res = await fetch(CERT_URL, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(
          errData.detail || `Certificate generation failed (${res.status})`
        );
      }

      const hashHeader = res.headers.get("X-Master-Hash") || "";
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "move_in_certificate.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setMasterHash(hashHeader);
      if (onCertificateGenerated) {
        onCertificateGenerated(Boolean(auditResult && includeAudit));
      }
    } catch (err) {
      setError(err.message || "Failed to generate certificate.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Protect Your Deposit — Move-In Checklist
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Upload up to 10 move-in photos to generate a SHA-256 timestamped
          Move-In Condition Certificate PDF.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="text"
          value={tenantName}
          onChange={(e) => setTenantName(e.target.value)}
          placeholder="Tenant Full Name"
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
        <input
          type="text"
          value={propertyAddress}
          onChange={(e) => setPropertyAddress(e.target.value)}
          placeholder="Property Address"
          className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition ${
          dragging
            ? "border-indigo-500 bg-indigo-50"
            : "border-slate-300 bg-slate-50"
        }`}
      >
        <p className="text-sm font-medium text-slate-700">
          Drag &amp; drop move-in photos here ({photos.length}/10)
        </p>
        <label className="mt-3 cursor-pointer rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-100">
          Select Photos
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => addFiles(e.target.files)}
          />
        </label>
      </div>

      {previews.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {previews.map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt={`Move-in preview ${idx + 1}`}
              className="h-24 w-full rounded-lg border border-slate-800 object-cover"
            />
          ))}
        </div>
      )}

      {auditResult && (
        <label className="flex items-center gap-2 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-200">
          <input
            type="checkbox"
            checked={includeAudit}
            onChange={(e) => setIncludeAudit(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-900 text-indigo-500"
          />
          <span>
            Include my audit risk summary in this certificate (recommended)
          </span>
        </label>
      )}

      <div className="flex flex-wrap gap-3 text-xs">
        <span className={hasName ? "text-emerald-400" : "text-slate-500"}>
          {hasName ? "✓" : "○"} Tenant name provided
        </span>
        <span className={hasAddress ? "text-emerald-400" : "text-slate-500"}>
          {hasAddress ? "✓" : "○"} Property address provided
        </span>
        <span className={hasPhotos ? "text-emerald-400" : "text-slate-500"}>
          {hasPhotos ? "✓" : "○"} 1-10 photos selected
        </span>
        {auditResult && (
          <span className="text-emerald-400">✓ Audit risk summary available</span>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-xs text-rose-300">
          {error}
        </div>
      )}

      {masterHash && (
        <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-4 text-xs text-emerald-200 space-y-1.5">
          <p className="font-semibold">
            Certificate generated. Save this file somewhere safe — it&apos;s
            your proof.
          </p>
          <p className="text-emerald-300/90">Master Batch SHA-256 Hash:</p>
          <p className="break-all font-mono text-[11px] text-emerald-100">
            {masterHash}
          </p>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleGenerate}
          disabled={!canGenerate}
          className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Generating Certificate..." : "Generate Certificate"}
        </button>
      </div>
    </section>
  );
}
