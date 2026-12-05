import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation } from "react-router-dom";

export default function RainbowFooterTransition({ children }) {
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);
  const [phase, setPhase] = useState("idle"); // idle | rising | receding
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (prevPathRef.current === location.pathname) return;
    prevPathRef.current = location.pathname;

    if (reducedMotion) return;

    setPhase("rising");
    const holdTimer = setTimeout(() => {
      setPhase("receding");
    }, 850); // 650ms rise + 200ms hold
    const doneTimer = setTimeout(() => {
      setPhase("idle");
    }, 1500); // + 650ms recede = 1500ms total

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
          transition={{ duration: 0.12 }}
        >
          {children}
        </motion.div>
      </AnimatePresence>

      {phase !== "idle" && (
        <motion.div
          className={`rainbow-footer-bar fixed bottom-0 left-0 right-0 z-50 overflow-hidden ${
            phase === "rising" ? "pointer-events-auto" : "pointer-events-none"
          }`}
          initial={{ height: "0%" }}
          animate={{ height: phase === "rising" ? "100%" : "0%" }}
          transition={{ duration: 0.65, ease: [0.65, 0, 0.35, 1] }}
        />
      )}
    </>
  );
}
