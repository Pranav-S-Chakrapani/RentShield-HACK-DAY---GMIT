import { useState } from "react";
import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import PageTransition from "./components/PageTransition";
import ThreeBackground from "./components/ThreeBackground";
import TopStatusBar, { THEMES } from "./components/TopStatusBar";
import OsWindow from "./components/OsWindow";
import VirtualDreamPlayer from "./components/VirtualDreamPlayer";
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
  const [themeKey, setThemeKey] = useState("cyan");
  const [crtEnabled, setCrtEnabled] = useState(false);

  const activeTheme = THEMES[themeKey] || THEMES.cyan;

  const navLinkClass = ({ isActive }) =>
    `rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
      isActive
        ? "glossy-btn text-white"
        : "text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
    }`;

  return (
    <BrowserRouter>
      <div
        className="relative min-h-screen bg-slate-50 text-slate-900"
        style={{
          "--theme-accent": activeTheme.accent,
          "--theme-bg": "#f8fafc",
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

          <main className="mx-auto w-full max-w-6xl flex-1 px-3 py-5 sm:px-4">
            <OsWindow title="C:\RENTSHIELD\BROWSER.EXE">
              <nav className="border-b border-slate-200 bg-white/80 px-4 py-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <NavLink
                    to="/"
                    onClick={() => playClickBeep()}
                    className="font-display text-lg font-bold tracking-tight text-slate-900"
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
            </OsWindow>
          </main>
        </div>

        <VirtualDreamPlayer />
        <ChatExe />
      </div>
    </BrowserRouter>
  );
}
