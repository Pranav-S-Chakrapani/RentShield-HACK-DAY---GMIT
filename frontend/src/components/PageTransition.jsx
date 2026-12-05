import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";

const COLS = 24;
const ROWS = 14;
const TOTAL_CELLS = COLS * ROWS;

function shuffleIndices(count) {
  const arr = Array.from({ length: count }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildBayerDataUrl() {
  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 8;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const matrix = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ];
  for (let y = 0; y < 8; y += 1) {
    for (let x = 0; x < 8; x += 1) {
      const threshold = matrix[y % 4][x % 4] / 16;
      ctx.fillStyle = threshold < 0.5 ? "#0a0a14" : "rgba(0, 229, 255, 0.15)";
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas.toDataURL();
}

export default function PageTransition({ children }) {
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);
  const [transitionType, setTransitionType] = useState("pixel");
  const [phase, setPhase] = useState("idle"); // idle | covering | revealing
  const [reducedMotion, setReducedMotion] = useState(false);

  const shuffledOrder = useMemo(() => shuffleIndices(TOTAL_CELLS), []);
  const bayerUrl = useMemo(() => buildBayerDataUrl(), []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    const prev = prevPathRef.current;
    if (prev === location.pathname) return;
    const isBigReveal = prev === "/audit" && location.pathname === "/dashboard";
    prevPathRef.current = location.pathname;

    if (reducedMotion) return;

    setTransitionType(isBigReveal ? "curtain" : "pixel");
    setPhase("covering");

    const holdTimer = setTimeout(() => {
      setPhase("revealing");
    }, isBigReveal ? 700 : 550);

    const doneTimer = setTimeout(() => {
      setPhase("idle");
    }, isBigReveal ? 1200 : 900);

    return () => {
      clearTimeout(holdTimer);
      clearTimeout(doneTimer);
    };
  }, [location.pathname, reducedMotion]);

  if (reducedMotion) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <>
      <AnimatePresence mode="wait">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>

      {phase !== "idle" && transitionType === "pixel" && (
        <div
          className={`fixed inset-0 z-50 grid grid-cols-24 grid-rows-14 ${
            phase === "covering" ? "pointer-events-auto" : "pointer-events-none"
          }`}
          style={{
            gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: TOTAL_CELLS }).map((_, idx) => {
            const orderIdx = shuffledOrder[idx];
            const delay = (orderIdx % 40) * 0.008;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: phase === "covering" ? 0 : 1 }}
                animate={{ opacity: phase === "covering" ? 1 : 0 }}
                transition={{ duration: 0.12, delay }}
                style={{ backgroundColor: "var(--bg-void)" }}
              />
            );
          })}
        </div>
      )}

      {phase !== "idle" && transitionType === "curtain" && (
        <motion.div
          className="fixed inset-0 z-50 pointer-events-auto"
          initial={{ y: "-100%" }}
          animate={{ y: phase === "covering" ? "0%" : "100%" }}
          transition={{ duration: 0.5, ease: [0.76, 0, 0.24, 1] }}
          style={{
            backgroundColor: "var(--bg-void)",
            backgroundImage: bayerUrl ? `url(${bayerUrl})` : undefined,
            backgroundRepeat: "repeat",
          }}
        />
      )}
    </>
  );
}
