import { useState } from "react";
import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import PageTransition from "./components/PageTransition";
import FloatingStickers from "./components/FloatingStickers";
import LandingPage from "./pages/LandingPage";
import AuditPage from "./pages/AuditPage";
import DashboardPage from "./pages/DashboardPage";
import ProtectPage from "./pages/ProtectPage";
import MethodologyPage from "./pages/MethodologyPage";

export default function App() {
  const [latestAudit, setLatestAudit] = useState(null);
  const [linkedCertificate, setLinkedCertificate] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
      isActive
        ? "glossy-btn text-white"
        : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
    }`;

  return (
    <BrowserRouter>
      <div className="y2k-mesh" />
      <FloatingStickers />

      <div className="relative z-10 min-h-screen text-slate-100">
        <nav className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#0a0a14]/80 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
            <NavLink
              to="/"
              className="font-display text-xl font-bold tracking-tight text-white"
            >
              RentShield
            </NavLink>
            <div className="flex flex-wrap items-center gap-1.5">
              <NavLink to="/" end className={navLinkClass}>
                Home
              </NavLink>
              <NavLink to="/audit" className={navLinkClass}>
                Audit
              </NavLink>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/protect" className={navLinkClass}>
                Protect
              </NavLink>
              <NavLink to="/methodology" className={navLinkClass}>
                Methodology
              </NavLink>
            </div>
          </div>
        </nav>

        <PageTransition>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route
              path="/audit"
              element={<AuditPage setLatestAudit={setLatestAudit} />}
            />
            <Route
              path="/dashboard"
              element={
                <DashboardPage
                  latestAudit={latestAudit}
                  linkedCertificate={linkedCertificate}
                />
              }
            />
            <Route
              path="/protect"
              element={
                <ProtectPage
                  latestAudit={latestAudit}
                  onCertificateGenerated={(usedAudit) => {
                    if (usedAudit) setLinkedCertificate(true);
                  }}
                />
              }
            />
            <Route path="/methodology" element={<MethodologyPage />} />
          </Routes>
        </PageTransition>
      </div>
    </BrowserRouter>
  );
}
