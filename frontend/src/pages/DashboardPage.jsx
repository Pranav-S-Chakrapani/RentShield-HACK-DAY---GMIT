import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Bar,
  BarChart,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import RiskGauge from "../components/RiskGauge";
import ClauseTable from "../components/ClauseTable";
import RedlinePanel from "../components/RedlinePanel";
import NegotiationCard from "../components/NegotiationCard";

const SEV_WEIGHTS = { high: 20, medium: 10, low: 5 };
const SEV_COLORS = { high: "#e8622c", medium: "#d97706", low: "#4d7c0f" };

export default function DashboardPage({ latestAudit, linkedCertificate }) {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state?.auditResult || latestAudit;
  const [lang, setLang] = useState("en");
  const [showTable, setShowTable] = useState(false);

  if (!result) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
          No Audit Loaded
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Run an agreement audit first to view your tenancy risk history &amp; breakdown.
        </p>
        <button
          type="button"
          onClick={() => navigate("/audit")}
          className="mt-6 rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          Go to /audit
        </button>
      </div>
    );
  }

  const cs = result.category_scores || {
    rent_fairness: 80,
    deposit_terms: 70,
    notice_period: 75,
    maintenance_split: 75,
    exit_clause_fairness: 70,
  };

  const radarData = [
    { category: "Rent Fairness", score: cs.rent_fairness },
    { category: "Deposit Terms", score: cs.deposit_terms },
    { category: "Notice Period", score: cs.notice_period },
    { category: "Maintenance", score: cs.maintenance_split },
    { category: "Exit Clause", score: cs.exit_clause_fairness },
  ];

  const barData = (result.flagged_clauses || []).map((fc, idx) => ({
    name: fc.clause.length > 32 ? `${fc.clause.slice(0, 32)}...` : fc.clause,
    weight: SEV_WEIGHTS[fc.severity] || 10,
    severity: fc.severity,
    idx,
  }));

  const summary =
    lang === "kn" && result.summary_kn
      ? result.summary_kn
      : result.summary_en || result.summary;
  const actionItems =
    lang === "kn" && (result.action_items_kn || []).length > 0
      ? result.action_items_kn
      : result.action_items_en || [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            Tenancy Risk Dashboard
          </h1>
          <p className="text-sm text-slate-500">
            Benchmarked against:{" "}
            <span className="font-semibold text-slate-700">
              {result.jurisdiction === "maharashtra"
                ? "Maharashtra Rent Control Act, 1999"
                : "Karnataka Rent Act, 1999"}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="inline-flex rounded-full border border-slate-700 bg-slate-950 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-full px-3 py-1 font-medium transition ${
                lang === "en" ? "glossy-btn text-white" : "text-slate-400"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang("kn")}
              className={`rounded-full px-3 py-1 font-medium transition ${
                lang === "kn" ? "glossy-btn text-white" : "text-slate-400"
              }`}
            >
              ಕನ್ನಡ
            </button>
          </div>
          <button
            type="button"
            onClick={() => navigate("/protect")}
            className="chrome-border rounded-full bg-slate-900 px-4 py-1.5 text-xs font-semibold text-slate-200 hover:bg-slate-800"
          >
            Protect Deposit →
          </button>
        </div>
      </div>

      {/* Top Row: Custom SVG Risk Gauge (left) + Recharts RadarChart (right) */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="chrome-border rounded-2xl bg-slate-900/75 p-6 flex flex-col justify-between">
          <RiskGauge
            score={result.risk_score}
            label={result.risk_label}
            linkedCertificate={linkedCertificate}
          />
          <p className="mt-2 text-sm leading-relaxed text-slate-300">
            {summary}
          </p>
          {actionItems.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs text-slate-300">
              {actionItems.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="chrome-border rounded-2xl bg-slate-900/75 p-6">
          <h2 className="font-display mb-2 text-lg font-semibold text-white">
            Category Fairness Radar (0–100)
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.15)" />
                <PolarAngleAxis
                  dataKey="category"
                  tick={{ fill: "#cbd5e1", fontSize: 12 }}
                />
                <Radar
                  name="Fairness"
                  dataKey="score"
                  stroke="#00e5ff"
                  fill="#00e5ff"
                  fillOpacity={0.28}
                  animationDuration={900}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Middle Row: Full-width Horizontal BarChart with "View as table" toggle */}
      <div className="chrome-border rounded-2xl bg-slate-900/75 p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white">
            Flagged Clauses ({barData.length})
          </h2>
          <button
            type="button"
            onClick={() => setShowTable((prev) => !prev)}
            className="rounded-full border border-slate-700 bg-slate-800 px-3.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            {showTable ? "View as chart" : "View as table"}
          </button>
        </div>

        {showTable ? (
          <ClauseTable flaggedClauses={result.flagged_clauses} />
        ) : barData.length === 0 ? (
          <p className="text-sm text-slate-400">No clauses flagged.</p>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" domain={[0, 25]} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={210}
                  tick={{ fill: "#e2e8f0", fontSize: 11 }}
                />
                <Tooltip />
                <Bar dataKey="weight" radius={[0, 6, 6, 0]} animationDuration={900}>
                  {barData.map((entry, idx) => (
                    <Cell
                      key={idx}
                      fill={SEV_COLORS[entry.severity] || "#ffd23f"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Bottom Row: Redlines + Negotiation Message */}
      <div className="space-y-6">
        <RedlinePanel redlines={result.redlines} />
        <NegotiationCard
          script={result.negotiation_script}
          unavailable={(result.partial_failure || []).includes("negotiation_script")}
        />
      </div>
    </div>
  );
}
