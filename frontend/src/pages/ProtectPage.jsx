import MoveInCertificate from "../components/MoveInCertificate";

export default function ProtectPage({ latestAudit, onCertificateGenerated }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div className="chrome-border rounded-2xl bg-gradient-to-r from-slate-900/90 via-slate-900/75 to-slate-800/80 p-6">
        <span className="font-pixel rounded-full border border-slate-300/40 bg-slate-800 px-3 py-0.5 text-sm tracking-widest text-slate-200">
          EVIDENCE VAULT
        </span>
        <h1 className="font-display mt-2 text-3xl font-bold text-white">
          Move-In Condition Certificate
        </h1>
        <p className="mt-1 text-sm text-slate-300">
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
