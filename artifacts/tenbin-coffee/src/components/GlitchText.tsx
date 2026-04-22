import { useState, useCallback, useRef } from "react";
import { motion } from "framer-motion";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%!?/\\|<>";

export function GlitchText({
  text,
  className,
  style,
  triggerOnView = true,
}: {
  text: string;
  className?: string;
  style?: React.CSSProperties;
  triggerOnView?: boolean;
}) {
  const [display, setDisplay] = useState(text);
  const [glitching, setGlitching] = useState(false);
  const inView = useRef(false);
  const running = useRef(false);

  const scramble = useCallback(() => {
    if (running.current) return;
    running.current = true;
    setGlitching(true);
    let iter = 0;

    const id = setInterval(() => {
      setDisplay(
        text.split("").map((ch, i) =>
          i < iter
            ? ch
            : ch === " "
            ? " "
            : CHARS[Math.floor(Math.random() * CHARS.length)]
        ).join("")
      );
      iter += 0.5;
      if (iter >= text.length) {
        clearInterval(id);
        setDisplay(text);
        running.current = false;
        setTimeout(() => setGlitching(false), 80);
      }
    }, 22);
  }, [text]);

  return (
    <motion.span
      className={className}
      style={{
        fontFamily: "monospace",
        cursor: "default",
        display: "inline-block",
        position: "relative",
        ...style,
      }}
      onViewportEnter={() => {
        if (triggerOnView && !inView.current) {
          inView.current = true;
          setTimeout(scramble, 120);
        }
      }}
      onMouseEnter={scramble}
      animate={glitching ? {
        x: [0, -2, 3, -1, 2, 0],
        textShadow: [
          "0 0 0px transparent",
          "2px 0 8px rgba(255,167,38,0.7), -2px 0 8px rgba(255,100,100,0.5)",
          "0 0 12px rgba(255,167,38,0.9)",
          "-2px 0 6px rgba(100,200,255,0.5)",
          "0 0 0px transparent",
        ],
      } : {
        x: 0,
        textShadow: "0 0 0px transparent",
      }}
      whileHover={{
        x: [0, -1, 2, -1, 0],
        transition: { duration: 0.25, ease: "easeOut" },
      }}
      transition={{
        x: { duration: 0.3, ease: "easeOut" },
        textShadow: { duration: 0.3 },
      }}
    >
      {display}
      {glitching && (
        <motion.span
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            color: "rgba(255,167,38,0.35)",
            clipPath: "inset(30% 0 40% 0)",
            pointerEvents: "none",
            userSelect: "none",
          }}
          animate={{ x: [-3, 3, -2, 0] }}
          transition={{ duration: 0.2, repeat: 1 }}
        >
          {display}
        </motion.span>
      )}
    </motion.span>
  );
}
