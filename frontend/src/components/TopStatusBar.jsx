import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { playClickBeep } from "../utils/soundFx";

export const THEMES = {
  cyan: {
    label: "Electric Cyan",
    accent: "#00e5ff",
    bg: "#05101a",
  },
  pink: {
    label: "Hyper Pink Grid",
    accent: "#ff007f",
    bg: "#12001a",
  },
  violet: {
    label: "Cyber Violet Mesh",
    accent: "#7b2cbf",
    bg: "#0a041a",
  },
  win95: {
    label: "Win95 Retro Dark",
    accent: "#c0c0c0",
    bg: "#0a0a14",
  },
};

export default function TopStatusBar({
  themeKey,
  setThemeKey,
  crtEnabled,
  setCrtEnabled,
}) {
  const location = useLocation();
  const [uptime, setUptime] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setUptime((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const mins = String(Math.floor(uptime / 60)).padStart(2, "0");
  const secs = String(uptime % 60).padStart(2, "0");

  return (
    <div className="border-b border-slate-200 bg-white/85 px-4 py-1.5 text-xs text-slate-700 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="font-pixel text-base font-bold tracking-wider text-indigo-700">
            ◆ Rental Shield
          </span>
          <span className="font-pixel hidden sm:inline rounded border border-slate-300 bg-slate-100 px-2 py-0.5 text-slate-700">
            y2k://projects/rentshield{location.pathname === "/" ? "" : location.pathname}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-pixel text-sm text-slate-400">
            UPTIME {mins}:{secs}
          </span>
          <button
            type="button"
            onClick={() => {
              playClickBeep();
              setCrtEnabled((p) => !p);
            }}
            className={`rounded border px-2 py-0.5 font-pixel text-sm transition ${
              crtEnabled
                ? "border-[var(--theme-accent)] bg-[var(--theme-accent)]/15 text-[var(--theme-accent)]"
                : "border-slate-700 bg-slate-900 text-slate-400"
            }`}
          >
            CRT: {crtEnabled ? "ON" : "OFF"}
          </button>
          <select
            aria-label="Theme Switcher"
            value={themeKey}
            onChange={(e) => {
              playClickBeep();
              setThemeKey(e.target.value);
            }}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-pixel text-sm text-slate-200 focus:outline-none"
          >
            {Object.entries(THEMES).map(([k, t]) => (
              <option key={k} value={k}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
