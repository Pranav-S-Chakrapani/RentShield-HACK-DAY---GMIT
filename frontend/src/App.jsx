import { useState } from "react";
import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import PageTransition from "./components/PageTransition";
import ThreeBackground from "./components/ThreeBackground";
import TopStatusBar, { THEMES } from "./components/TopStatusBar";
import ChatExe from "./components/ChatExe";
import LandingPage from "./pages/LandingPage";
import AuditPage from "./pages/AuditPage";
import DashboardPage from "./pages/DashboardPage";
import ProtectPage from "./pages/ProtectPage";
import MethodologyPage from "./pages/MethodologyPage";
import { playClickBeep } from "./utils/soundFx";

export default function App() {
  const [latestAudit, setLatestAudit] = useState(null);
  const [linkedCertificate, setLinkedCertificate] = useState(false);
  const [themeKey, setThemeKey] = useState("terracotta");
  const [crtEnabled, setCrtEnabled] = useState(false);

  const activeTheme = THEMES[themeKey] || THEMES.terracotta;

  const navLinkClass = ({ isActive }) =>
    `rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
      isActive
        ? "glossy-btn text-white"
        : "text-[#6b6560] hover:bg-[#efe7dc] hover:text-[#1a1a1a]"
    }`;

  return (
    <BrowserRouter>
      <div
        className="relative min-h-screen text-[#1a1a1a]"
        style={{
          "--theme-accent": activeTheme.accent,
          "--theme-bg": activeTheme.bg,
          backgroundColor: activeTheme.bg,
        }}
      >
        <div className="y2k-mesh" />
        <ThreeBackground accentColor={activeTheme.accent} />
        {crtEnabled && <div className="crt-scanlines" aria-hidden="true" />}

        <div className="relative z-10 flex min-h-screen flex-col">
          <TopStatusBar
            themeKey={themeKey}
            setThemeKey={setThemeKey}
            crtEnabled={crtEnabled}
            setCrtEnabled={setCrtEnabled}
          />

          <nav className="border-b border-[#e5ddd1] bg-[#faf6f0]/80 px-4 py-3 backdrop-blur-md">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
              <NavLink
                to="/"
                onClick={() => playClickBeep()}
                className="font-display text-lg font-bold tracking-tight text-[#1a1a1a]"
              >
                RentShield
              </NavLink>
              <div className="flex flex-wrap items-center gap-1.5">
                <NavLink to="/" end onClick={() => playClickBeep()} className={navLinkClass}>
                  Home
                </NavLink>
                <NavLink to="/audit" onClick={() => playClickBeep()} className={navLinkClass}>
                  Audit
                </NavLink>
                <NavLink to="/dashboard" onClick={() => playClickBeep()} className={navLinkClass}>
                  Audit History
                </NavLink>
                <NavLink to="/protect" onClick={() => playClickBeep()} className={navLinkClass}>
                  Protect
                </NavLink>
                <NavLink to="/methodology" onClick={() => playClickBeep()} className={navLinkClass}>
                  Methodology
                </NavLink>
              </div>
            </div>
          </nav>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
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
          </main>
        </div>

        <ChatExe />
      </div>
    </BrowserRouter>
  );
}
