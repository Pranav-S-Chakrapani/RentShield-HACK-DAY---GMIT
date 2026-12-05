import { motion } from "framer-motion";

const RISK_COLOR_MAP = {
  Low: "#c6ff00",
  Moderate: "#ffd23f",
  High: "#ff8c42",
  Critical: "#ff2d95",
};

export default function RiskGauge({ score = 0, label = "Moderate", linkedCertificate = false }) {
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.75; // 270-degree arc
  const targetOffset = arcLength - (Math.min(100, Math.max(0, score)) / 100) * arcLength;
  const strokeColor = RISK_COLOR_MAP[label] || RISK_COLOR_MAP.Moderate;

  return (
    <div className="relative flex flex-col items-center justify-center p-4">
      {linkedCertificate && (
        <span className="font-pixel mb-2 rounded-full border border-slate-300/40 bg-slate-800/80 px-3 py-0.5 text-sm tracking-wide text-slate-200 shadow-[0_0_12px_rgba(232,232,232,0.2)]">
          Linked to your Move-In Certificate
        </span>
      )}
      <div className="relative h-52 w-52">
        <svg viewBox="0 0 200 200" className="h-full w-full -rotate-[225deg]">
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="16"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
          />
          <motion.circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="16"
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
            initial={{ strokeDashoffset: arcLength }}
            animate={{ strokeDashoffset: targetOffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-pixel text-6xl leading-none" style={{ color: strokeColor }}>
            {score}
          </span>
          <span className="font-pixel mt-1 text-lg uppercase tracking-wider text-slate-300">
            {label} Risk
          </span>
        </div>
      </div>
    </div>
  );
}
