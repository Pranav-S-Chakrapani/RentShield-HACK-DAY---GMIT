import { useEffect, useState } from "react";
import { playClickBeep, playSynthNote } from "../utils/soundFx";

const NOTES = [261.6, 293.7, 329.6, 392.0, 440.0, 523.3];

export default function VirtualDreamPlayer() {
  const [playing, setPlaying] = useState(false);
  const [bars, setBars] = useState(() => Array.from({ length: 12 }, () => 25));

  useEffect(() => {
    if (!playing) {
      setBars(Array.from({ length: 12 }, () => 20));
      return undefined;
    }
    let step = 0;
    const id = setInterval(() => {
      setBars(Array.from({ length: 12 }, () => 20 + Math.floor(Math.random() * 80)));
      playSynthNote(NOTES[step % NOTES.length]);
      step += 1;
    }, 320);
    return () => clearInterval(id);
  }, [playing]);

  return (
    <div className="chrome-border fixed bottom-4 left-4 z-40 hidden w-56 rounded-xl bg-[#0a0a16]/90 p-3 backdrop-blur-md md:block">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-pixel text-sm tracking-wider text-[var(--theme-accent)]">
          Virtual.dream
        </span>
        <button
          type="button"
          onClick={() => {
            playClickBeep();
            setPlaying((p) => !p);
          }}
          className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 font-pixel text-xs text-white hover:bg-slate-700"
        >
          {playing ? "PAUSE" : "PLAY"}
        </button>
      </div>
      <div className="flex h-8 items-end gap-1">
        {bars.map((h, i) => (
          <div
            key={i}
            className="flex-1 rounded-t bg-[var(--theme-accent)] transition-all duration-150"
            style={{ height: `${h}%`, opacity: playing ? 0.85 : 0.3 }}
          />
        ))}
      </div>
    </div>
  );
}
