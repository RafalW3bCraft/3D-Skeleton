import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const lines = [
  "Preparing your coffee experience...",
  "Loading single-origin profiles...",
  "Calibrating 3D render pipeline...",
  "Mapping bean geometries...",
  "Generating WebGL environments...",
  "System ready.",
];

const coffeeFacts = [
  "Ethiopia is the birthplace of Arabica — discovered around 850 AD.",
  "Specialty coffee scores 80+ on a 100-point SCA scale.",
  "A single espresso contains roughly 63mg of caffeine.",
  "Light roasts retain more caffeine than dark — heat burns it off.",
  "Coffee is the second most traded commodity on Earth after oil.",
];

export function Loader({ onComplete }: { onComplete: () => void }) {
  const [currentLine, setCurrentLine] = useState(0);
  const [visible, setVisible] = useState(true);
  const [factIdx, setFactIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setFactIdx((i) => (i + 1) % coffeeFacts.length), 1800);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (currentLine < lines.length - 1) {
      const t = setTimeout(() => setCurrentLine((n) => n + 1), 340);
      return () => clearTimeout(t);
    } else {
      const t = setTimeout(() => { setVisible(false); setTimeout(onComplete, 700); }, 700);
      return () => clearTimeout(t);
    }
  }, [currentLine, onComplete]);

  const progress = ((currentLine + 1) / lines.length) * 100;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[9000] flex flex-col items-center justify-center gap-3 px-8"
          style={{ background: "#080706" }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Brand */}
          <div className="flex items-baseline gap-2 mb-8">
            <span className="font-sans font-bold text-2xl tracking-[0.18em] text-white">TENBIN</span>
            <span className="font-mono text-base" style={{ color: "rgba(255,167,38,0.6)" }}>coffee</span>
          </div>

          {/* Terminal lines */}
          <div className="flex flex-col gap-1 w-full max-w-sm">
            {lines.slice(0, currentLine + 1).map((line, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: i === currentLine ? 1 : 0.25, x: 0 }}
                transition={{ duration: 0.3 }}
                className="font-mono text-sm"
                style={{ color: i === currentLine ? "#ffffff" : "rgba(255,255,255,0.25)" }}
              >
                <span style={{ color: "rgba(255,167,38,0.45)" }} className="mr-2">{'>'}</span>
                {line}
                {i === currentLine && (
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                    className="ml-1 inline-block w-2 h-[13px] align-middle"
                    style={{ background: "#FFA726" }}
                  />
                )}
              </motion.div>
            ))}
          </div>

          {/* Gold progress bar */}
          <div className="mt-8 w-full max-w-sm h-px overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,0.06)" }}>
            <motion.div
              className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg, #C77800, #FFA726, #FFB74D)" }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            />
          </div>

          {/* Coffee fact + % */}
          <div className="flex justify-between w-full max-w-sm mt-2">
            <AnimatePresence mode="wait">
              <motion.p
                key={factIdx}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.4 }}
                className="font-mono text-[10px] max-w-[80%] leading-relaxed"
                style={{ color: "rgba(255,255,255,0.18)" }}
              >
                {coffeeFacts[factIdx]}
              </motion.p>
            </AnimatePresence>
            <span className="font-mono text-[10px] shrink-0 ml-4" style={{ color: "#FFA726" }}>
              {Math.round(progress)}%
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
