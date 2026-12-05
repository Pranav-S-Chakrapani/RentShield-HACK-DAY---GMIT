import { useNavigate } from "react-router-dom";
import { playClickBeep } from "../utils/soundFx";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex min-h-[68vh] max-w-4xl flex-col items-center justify-center px-6 py-12 text-center">
      <span className="font-pixel mb-4 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold tracking-wider text-indigo-700">
        KARNATAKA TENANCY RISK READER
      </span>
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
        RentShield
      </h1>
      <p className="mt-3 text-lg font-semibold text-indigo-600 sm:text-xl">
        The Lease That Can&apos;t Be Gaslit
      </p>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
        Spot unfair clauses against Karnataka Rent Act, 1999 in seconds, get
        copyable fair redlines, and lock in tamper-evident SHA-256 move-in
        photo proof.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => {
            playClickBeep();
            navigate("/audit");
          }}
          className="rounded-full bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          Launch Auditor →
        </button>
        <button
          type="button"
          onClick={() => {
            playClickBeep();
            navigate("/protect");
          }}
          className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          Deposit Vault (/protect)
        </button>
      </div>

      <p className="font-pixel mt-10 text-xs tracking-widest text-slate-500">
        BUILT BY TEAM <span className="font-semibold text-indigo-600">PAWESOME</span> · HACK DAY – GMIT
      </p>
    </div>
  );
}
