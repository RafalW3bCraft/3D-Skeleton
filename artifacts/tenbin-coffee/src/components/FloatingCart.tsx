import { useRef, useEffect, useCallback } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cart";

interface OrbitalBean { id: number; angle: number; radius: number; speed: number; size: number; }

const ORBITAL_BEANS: OrbitalBean[] = Array.from({ length: 5 }, (_, i) => ({
  id: i,
  angle: (i / 5) * Math.PI * 2,
  radius: 38 + Math.random() * 8,
  speed: 0.008 + Math.random() * 0.006,
  size: 3 + Math.random() * 2,
}));

function OrbitalBeans({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const anglesRef = useRef(ORBITAL_BEANS.map((b) => b.angle));
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (!active) {
      if (raf.current) cancelAnimationFrame(raf.current);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const tick = () => {
      raf.current = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      ORBITAL_BEANS.forEach((bean, i) => {
        anglesRef.current[i] += bean.speed;
        const angle = anglesRef.current[i];
        const x = cx + Math.cos(angle) * bean.radius;
        const y = cy + Math.sin(angle) * bean.radius * 0.45;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.ellipse(0, 0, bean.size, bean.size * 0.65, 0, 0, Math.PI * 2);
        const alpha = 0.35 + (Math.sin(angle * 2) + 1) * 0.2;
        ctx.fillStyle = `rgba(255,167,38,${alpha})`;
        ctx.shadowColor = "rgba(255,167,38,0.6)";
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.restore();
      });
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [active]);

  if (!active) return null;
  return (
    <canvas
      ref={canvasRef}
      width={120}
      height={120}
      className="absolute pointer-events-none"
      style={{ left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
    />
  );
}

export function FloatingCart() {
  const { count, openCart } = useCartStore();
  const cartCount = count();
  const containerRef = useRef<HTMLDivElement>(null);
  const rotX = useMotionValue(15);
  const rotY = useMotionValue(-20);
  const springX = useSpring(rotX, { stiffness: 50, damping: 12 });
  const springY = useSpring(rotY, { stiffness: 50, damping: 12 });
  const autoAngle = useRef(0);
  const raf = useRef<number | null>(null);
  const prevCount = useRef(cartCount);
  const touchOrigin = useRef<{ x: number; y: number } | null>(null);

  const startAutoRotate = useCallback(() => {
    if (raf.current) cancelAnimationFrame(raf.current);
    const tick = () => {
      autoAngle.current += 0.38;
      rotY.set(autoAngle.current);
      rotX.set(Math.sin(autoAngle.current * 0.011) * 14 + 10);
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [rotX, rotY]);

  useEffect(() => {
    startAutoRotate();
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [startAutoRotate]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    if (raf.current) { cancelAnimationFrame(raf.current); raf.current = null; }
    rotY.set(((e.clientX - cx) / (rect.width / 2)) * 32 + autoAngle.current % 360);
    rotX.set(-((e.clientY - cy) / (rect.height / 2)) * 24 + 10);
  };

  const handleMouseLeave = () => startAutoRotate();

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    touchOrigin.current = { x: touch.clientX, y: touch.clientY };
    if (raf.current) { cancelAnimationFrame(raf.current); raf.current = null; }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchOrigin.current) return;
    const touch = e.touches[0];
    const dx = (touch.clientX - touchOrigin.current.x) / 40;
    const dy = (touch.clientY - touchOrigin.current.y) / 40;
    rotY.set(dx * 32 + autoAngle.current % 360);
    rotX.set(-dy * 24 + 10);
  };

  const handleTouchEnd = () => {
    touchOrigin.current = null;
    startAutoRotate();
  };

  const size = 36;
  const half = size / 2;

  const faces = [
    { transform: `translateZ(${half}px)` },
    { transform: `rotateY(180deg) translateZ(${half}px)` },
    { transform: `rotateY(90deg) translateZ(${half}px)` },
    { transform: `rotateY(-90deg) translateZ(${half}px)` },
    { transform: `rotateX(90deg) translateZ(${half}px)` },
    { transform: `rotateX(-90deg) translateZ(${half}px)` },
  ];

  const isNew = cartCount > prevCount.current;
  useEffect(() => { prevCount.current = cartCount; }, [cartCount]);

  return (
    <motion.button
      onClick={openCart}
      initial={{ opacity: 0, scale: 0, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 2.4, type: "spring", stiffness: 280, damping: 22 }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.91 }}
      className="fixed bottom-8 right-8 z-[150] flex flex-col items-center gap-2 group"
      aria-label={`Open cart${cartCount > 0 ? ` — ${cartCount} item${cartCount > 1 ? "s" : ""}` : ""}`}
    >
      {/* Outer pulsing glow ring */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{ inset: -14 }}
        animate={{
          boxShadow: cartCount > 0
            ? ["0 0 0px rgba(255,167,38,0)", "0 0 35px rgba(255,167,38,0.3)", "0 0 0px rgba(255,167,38,0)"]
            : "none",
        }}
        transition={{ duration: 2.2, repeat: Infinity }}
      />

      {/* Orbital beans */}
      <div className="absolute inset-0 pointer-events-none" style={{ inset: -20 }}>
        <OrbitalBeans active={cartCount > 0} />
      </div>

      {/* 3D Cube */}
      <div
        ref={containerRef}
        style={{ width: size * 2.8, height: size * 2.8, perspective: size * 8 }}
        className="flex items-center justify-center relative"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {[
          "top-1 left-1 border-t border-l",
          "top-1 right-1 border-t border-r",
          "bottom-1 left-1 border-b border-l",
          "bottom-1 right-1 border-b border-r",
        ].map((cls, i) => (
          <div
            key={i}
            className={`absolute w-3 h-3 ${cls} pointer-events-none`}
            style={{ borderColor: cartCount > 0 ? "rgba(255,167,38,0.35)" : "rgba(255,255,255,0.1)" }}
          />
        ))}

        <motion.div
          style={{
            width: size,
            height: size,
            transformStyle: "preserve-3d",
            rotateX: springX,
            rotateY: springY,
          }}
        >
          {faces.map((face, i) => (
            <motion.div
              key={i}
              style={{
                position: "absolute",
                width: size,
                height: size,
                transform: face.transform,
                backfaceVisibility: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              animate={{
                borderColor: cartCount > 0 ? "rgba(255,167,38,0.5)" : "rgba(255,255,255,0.2)",
                backgroundColor: i === 0
                  ? cartCount > 0 ? "rgba(255,167,38,0.09)" : "rgba(255,255,255,0.04)"
                  : cartCount > 0 ? "rgba(255,167,38,0.04)" : "rgba(255,255,255,0.02)",
              }}
              transition={{ duration: 0.5 }}
              className="border"
            >
              {i === 0 && (
                <AnimatePresence mode="wait">
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 1.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 380, damping: 18 }}
                    className="font-mono font-bold text-[11px]"
                    style={{ color: cartCount > 0 ? "#FFA726" : "rgba(255,255,255,0.35)" }}
                  >
                    {cartCount > 0 ? cartCount : "☕"}
                  </motion.span>
                </AnimatePresence>
              )}
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* Label */}
      <motion.span
        className="font-mono text-[9px] tracking-widest uppercase"
        animate={{ color: cartCount > 0 ? "rgba(255,167,38,0.75)" : "rgba(255,255,255,0.25)" }}
        transition={{ duration: 0.4 }}
      >
        {cartCount > 0 ? `${cartCount} item${cartCount > 1 ? "s" : ""}` : "Cart"}
      </motion.span>

      {/* Pulse on item add */}
      <AnimatePresence>
        {isNew && (
          <motion.div
            className="absolute inset-0 rounded-full border-2 pointer-events-none"
            style={{ borderColor: "rgba(255,167,38,0.7)" }}
            initial={{ scale: 1, opacity: 0.9 }}
            animate={{ scale: 2.5, opacity: 0 }}
            exit={{}}
            transition={{ duration: 0.65, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
    </motion.button>
  );
}
