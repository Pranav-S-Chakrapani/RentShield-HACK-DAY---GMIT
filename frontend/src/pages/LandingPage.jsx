import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto flex min-h-[78vh] max-w-4xl flex-col items-center justify-center px-4 text-center">
      <span className="font-pixel mb-4 rounded-full border border-[#00e5ff]/40 bg-[#00e5ff]/10 px-4 py-1 text-base tracking-widest text-[#00e5ff]">
        KARNATAKA TENANCY RISK READER
      </span>
      <h1 className="font-display text-5xl font-bold tracking-tight text-white sm:text-7xl">
        RentShield
      </h1>
      <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
        Spot unfair clauses against Karnataka Rent Act, 1999 in seconds, get
        copyable fair redlines, and lock in tamper-evident move-in photo proof.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <motion.button
          type="button"
          onClick={() => navigate("/audit")}
          whileHover={{ scale: 1.03, filter: "brightness(1.12)" }}
          whileTap={{ scale: 0.98 }}
          className="glossy-btn rounded-full px-8 py-3.5 text-base font-semibold text-white"
        >
          Check My Agreement
        </motion.button>
        <button
          type="button"
          onClick={() => navigate("/protect")}
          className="chrome-border rounded-full bg-slate-900/80 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
        >
          Move-In Evidence Vault
        </button>
      </div>
    </div>
  );
}
