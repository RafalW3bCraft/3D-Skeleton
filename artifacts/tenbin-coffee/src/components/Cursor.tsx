import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Trail { id: number; x: number; y: number; }

export function Cursor() {
  const [position, setPosition] = useState({ x: -200, y: -200 });
  const [isHovering, setIsHovering] = useState(false);
  const [isCart, setIsCart] = useState(false);
  const [isXray, setIsXray] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [trails, setTrails] = useState<Trail[]>([]);
  const trailId = useRef(0);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const pos = { x: e.clientX, y: e.clientY };
      setPosition(pos);
      if (!isVisible) setIsVisible(true);

      trailId.current++;
      const id = trailId.current;
      setTrails((prev) => [...prev.slice(-8), { id, x: pos.x, y: pos.y }]);
      setTimeout(() => setTrails((prev) => prev.filter((t) => t.id !== id)), 450);

      const target = e.target as HTMLElement;
      const inCart = !!target.closest("[data-cart]");
      const inCube = !!target.closest("[data-xray]");
      const xrayActive = target.closest("[data-xray]")?.getAttribute("data-xray") === "true";
      setIsCart(inCart);
      setIsXray(inCube && !!xrayActive);
      setIsHovering(!!target.closest('a, button, input, [role="button"]') && !inCart && !inCube);
    };

    const onMouseLeave = () => setIsVisible(false);
    const onMouseEnter = () => setIsVisible(true);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("mouseenter", onMouseEnter);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("mouseenter", onMouseEnter);
    };
  }, [isVisible]);

  if (typeof window === "undefined") return null;

  const size = isCart ? 48 : isXray ? 44 : isHovering ? 50 : 18;
  const offset = size / 2;

  return (
    <>
      {/* Steam trail */}
      {trails.map((trail) => (
        <motion.div
          key={trail.id}
          className="fixed top-0 left-0 pointer-events-none z-[9998] rounded-full"
          style={{
            width: isXray ? 3 : 4,
            height: isXray ? 3 : 4,
            x: trail.x - 2,
            y: trail.y - 2,
            background: isXray ? "rgba(255,167,38,0.35)" : "rgba(255,255,255,0.18)",
          }}
          initial={{ opacity: 0.45, scale: 1 }}
          animate={{ opacity: 0, scale: 0.2, y: trail.y - 16 }}
          transition={{ duration: 0.42, ease: "easeOut" }}
        />
      ))}

      {/* Main cursor */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999] rounded-full flex items-center justify-center"
        animate={{
          x: position.x - offset,
          y: position.y - offset,
          width: size,
          height: size,
          opacity: isVisible ? 1 : 0,
          borderColor: isCart
            ? "#FFA726"
            : isXray
            ? "rgba(255,167,38,0.8)"
            : isHovering
            ? "rgba(255,255,255,0.75)"
            : "rgba(255,255,255,0.85)",
          backgroundColor: isCart
            ? "rgba(255,167,38,0.10)"
            : isXray
            ? "rgba(255,167,38,0.06)"
            : isHovering
            ? "rgba(255,255,255,0.06)"
            : "transparent",
          boxShadow: isCart
            ? "0 0 18px rgba(255,167,38,0.35)"
            : isXray
            ? "0 0 24px rgba(255,167,38,0.25)"
            : "none",
          borderRadius: isXray ? "2px" : "9999px",
        }}
        style={{ borderWidth: isXray ? 1 : 1, borderStyle: isXray ? "dashed" : "solid" }}
        transition={{ type: "spring", stiffness: 200, damping: 18, mass: 0.8 }}
      >
        {/* Cart icon */}
        <AnimatePresence>
          {isCart && (
            <motion.span
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs"
              style={{ color: "#FFA726" }}
            >
              ☕
            </motion.span>
          )}
        </AnimatePresence>

        {/* X-ray crosshair lines */}
        <AnimatePresence>
          {isXray && (
            <>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                exit={{ scaleX: 0 }}
                className="absolute left-0 right-0 h-px"
                style={{ background: "rgba(255,167,38,0.6)", top: "50%", transform: "translateY(-50%)" }}
              />
              <motion.div
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                exit={{ scaleY: 0 }}
                className="absolute top-0 bottom-0 w-px"
                style={{ background: "rgba(255,167,38,0.6)", left: "50%", transform: "translateX(-50%)" }}
              />
            </>
          )}
        </AnimatePresence>

        {/* Inner dot */}
        {!isHovering && !isCart && !isXray && (
          <div className="w-1 h-1 rounded-full bg-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        )}
      </motion.div>
    </>
  );
}
