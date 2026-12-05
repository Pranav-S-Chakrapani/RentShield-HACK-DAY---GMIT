import MoveInCertificate from "../components/MoveInCertificate";

export default function ProtectPage({ latestAudit, onCertificateGenerated }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <span className="font-pixel rounded-full border border-slate-300 bg-white px-3 py-0.5 text-xs font-semibold tracking-wider text-slate-700">
          EVIDENCE VAULT
        </span>
        <h1 className="font-display mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Move-In Condition Certificate
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Cryptographically hash your move-in photos (SHA-256 + UTC timestamp)
          and optionally link your tenancy risk summary into one tamper-evident
          PDF dossier.
        </p>
      </div>

      <MoveInCertificate
        auditResult={latestAudit}
        onCertificateGenerated={onCertificateGenerated}
      />
    </div>
  );
}
