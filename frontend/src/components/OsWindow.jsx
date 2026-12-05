import { useState } from "react";
import { motion } from "framer-motion";
import { playClickBeep, playDragSound } from "../utils/soundFx";

export default function OsWindow({
  title = "C:\\RENTSHIELD\\BROWSER.EXE",
  children,
  className = "",
  draggable = false,
}) {
  const [minimized, setMinimized] = useState(false);

  return (
    <motion.div
      drag={draggable}
      dragMomentum={false}
      onDragStart={() => playDragSound()}
      className={`chrome-border rounded-xl bg-white/90 backdrop-blur-md overflow-hidden ${className}`}
    >
      <div className="flex items-center justify-between border-b border-slate-200 bg-gradient-to-r from-slate-100 via-white to-slate-100 px-3 py-2 select-none">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Close"
            onClick={() => playClickBeep()}
            className="h-3 w-3 rounded-full bg-[#ff2d95] hover:brightness-125"
          />
          <button
            type="button"
            aria-label="Minimize"
            onClick={() => {
              playClickBeep();
              setMinimized((p) => !p);
            }}
            className="h-3 w-3 rounded-full bg-[#ffd23f] hover:brightness-125"
          />
          <span className="h-3 w-3 rounded-full bg-[#c6ff00]" />
          <span className="font-pixel ml-2 text-xs font-semibold tracking-wider text-slate-700">
            {title}
          </span>
        </div>
        <span className="font-pixel text-xs text-slate-500">Y2K-OS v2.0</span>
      </div>
      {!minimized && <div className="p-1">{children}</div>}
    </motion.div>
  );
}
