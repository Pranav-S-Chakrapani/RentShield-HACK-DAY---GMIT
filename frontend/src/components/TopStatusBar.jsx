import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { playClickBeep } from "../utils/soundFx";

export const THEMES = {
  terracotta: {
    label: "Warm Terracotta",
    accent: "#e8622c",
    bg: "#faf6f0",
  },
  saffron: {
    label: "Saffron Sand",
    accent: "#d97706",
    bg: "#fbf7ef",
  },
  clay: {
    label: "Earthy Clay",
    accent: "#b45309",
    bg: "#f7f2ea",
  },
  cream: {
    label: "Classic Cream",
    accent: "#1a1a1a",
    bg: "#faf6f0",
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
    <div className="border-b border-[#e5ddd1] bg-[#faf6f0]/90 px-4 py-1.5 text-xs text-[#1a1a1a] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="font-pixel text-sm font-bold tracking-wider text-[#e8622c]">
            ◆ Rental Shield
          </span>
          <span className="font-pixel hidden sm:inline rounded border border-[#dfd5c7] bg-[#f3ece2] px-2 py-0.5 text-[#6b6560]">
            rentshield://india{location.pathname === "/" ? "" : location.pathname}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-pixel text-xs text-[#6b6560]">
            UPTIME {mins}:{secs}
          </span>
          <button
            type="button"
            onClick={() => {
              playClickBeep();
              setCrtEnabled((p) => !p);
            }}
            className={`rounded border px-2 py-0.5 font-pixel text-xs transition ${
              crtEnabled
                ? "border-[#e8622c] bg-[#e8622c]/10 text-[#e8622c]"
                : "border-[#dfd5c7] bg-[#f3ece2] text-[#6b6560]"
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
            className="rounded border border-[#dfd5c7] bg-[#f3ece2] px-2 py-0.5 font-pixel text-xs text-[#1a1a1a] focus:outline-none"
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
