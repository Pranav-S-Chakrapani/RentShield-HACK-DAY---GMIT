import { motion } from "framer-motion";

export default function FloatingStickers() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <motion.svg
        width="44"
        height="44"
        viewBox="0 0 44 44"
        className="absolute left-6 top-24 opacity-40"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <path
          d="M22 2L26 18L42 22L26 26L22 42L18 26L2 22L18 18Z"
          fill="none"
          stroke="#00e5ff"
          strokeWidth="2"
        />
      </motion.svg>
      <motion.svg
        width="38"
        height="38"
        viewBox="0 0 38 38"
        className="absolute right-8 bottom-20 opacity-35"
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <circle cx="19" cy="19" r="15" fill="none" stroke="#ff2d95" strokeWidth="2" />
        <circle cx="19" cy="19" r="6" fill="#c6ff00" />
      </motion.svg>
    </div>
  );
}
