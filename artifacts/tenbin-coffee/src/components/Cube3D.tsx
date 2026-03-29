import { useRef, useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";

interface Bean { id: number; x: number; y: number; z: number; size: number; dur: number; delay: number; }

interface Cube3DProps {
  size?: number;
  label?: string;
  sublabel?: string;
  accentColor?: string;
  autoRotate?: boolean;
  xrayOnHover?: boolean;
}

export function Cube3D({
  size = 160,
  label = "3D",
  sublabel = "",
  accentColor = "rgba(255,255,255,0.15)",
  autoRotate = true,
  xrayOnHover = true,
}: Cube3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rotX = useMotionValue(20);
  const rotY = useMotionValue(-30);
  const springX = useSpring(rotX, { stiffness: 55, damping: 12 });
  const springY = useSpring(rotY, { stiffness: 55, damping: 12 });
  const [hovered, setHovered] = useState(false);
  const [xray, setXray] = useState(false);
  const autoAngle = useRef(0);
  const raf = useRef<number | null>(null);
  const xrayTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [beans] = useState<Bean[]>(() =>
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 70,
      y: (Math.random() - 0.5) * 70,
      z: (Math.random() - 0.5) * 70,
      size: 5 + Math.random() * 7,
      dur: 2.2 + Math.random() * 2.5,
      delay: Math.random() * 2.5,
    }))
  );

  useEffect(() => {
    if (autoRotate && !hovered) {
      const tick = () => {
        autoAngle.current += 0.28;
        rotY.set(autoAngle.current);
        rotX.set(Math.sin(autoAngle.current * 0.009) * 20 + 14);
        raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
      return () => { if (raf.current) cancelAnimationFrame(raf.current); };
    }
  }, [autoRotate, hovered, rotX, rotY]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    if (raf.current) { cancelAnimationFrame(raf.current); raf.current = null; }
    rotY.set(dx * 42 + autoAngle.current % 360);
    rotX.set(-dy * 30 + 10);
  };

  const handleMouseEnter = () => {
    setHovered(true);
    if (xrayOnHover) {
      xrayTimer.current = setTimeout(() => setXray(true), 500);
    }
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setXray(false);
    if (xrayTimer.current) clearTimeout(xrayTimer.current);
    if (autoRotate) {
      const tick = () => {
        autoAngle.current += 0.28;
        rotY.set(autoAngle.current);
        rotX.set(Math.sin(autoAngle.current * 0.009) * 20 + 14);
        raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    }
  };

  const half = size / 2;

  const faces = [
    { transform: `translateZ(${half}px)`, label: "FRONT" },
    { transform: `rotateY(180deg) translateZ(${half}px)`, label: "BACK" },
    { transform: `rotateY(90deg) translateZ(${half}px)`, label: "RIGHT" },
    { transform: `rotateY(-90deg) translateZ(${half}px)`, label: "LEFT" },
    { transform: `rotateX(90deg) translateZ(${half}px)`, label: "TOP" },
    { transform: `rotateX(-90deg) translateZ(${half}px)`, label: "BTM" },
  ];

  const edgeColor = xray ? "rgba(255,167,38,0.9)" : "rgba(255,255,255,0.18)";
  const faceOpacity = xray ? 0.02 : undefined;

  return (
    <div
      ref={containerRef}
      style={{ width: size * 2.4, height: size * 2.4, perspective: size * 7 }}
      className="flex items-center justify-center select-none relative"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Outer ambient glow */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: size * 1.6,
          height: size * 1.6,
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          background: xray
            ? "radial-gradient(circle, rgba(255,140,0,0.14) 0%, transparent 70%)"
            : `radial-gradient(circle, ${accentColor.replace(/[\d.]+\)$/, "0.12)")} 0%, transparent 70%)`,
          filter: "blur(20px)",
        }}
        animate={{ opacity: xray ? [0.6, 1, 0.6] : hovered ? 0.9 : 0.5 }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Orbital ring 1 */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: size * 1.85,
          height: size * 1.85,
          left: "50%",
          top: "50%",
          marginLeft: -(size * 1.85) / 2,
          marginTop: -(size * 1.85) / 2,
          border: "1px solid",
          borderColor: xray ? "rgba(255,167,38,0.35)" : "rgba(255,255,255,0.05)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      >
        {/* Orbital dot on ring 1 */}
        <motion.div
          className="absolute w-1.5 h-1.5 rounded-full"
          style={{
            left: "50%",
            top: 0,
            marginLeft: -3,
            marginTop: -3,
            background: xray ? "#FFA726" : "rgba(255,255,255,0.3)",
            boxShadow: xray ? "0 0 8px rgba(255,167,38,0.8)" : "0 0 4px rgba(255,255,255,0.3)",
          }}
        />
      </motion.div>

      {/* Orbital ring 2 (counter-rotate) */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: size * 2.1,
          height: size * 2.1,
          left: "50%",
          top: "50%",
          marginLeft: -(size * 2.1) / 2,
          marginTop: -(size * 2.1) / 2,
          border: "1px solid",
          borderColor: xray ? "rgba(255,167,38,0.15)" : "rgba(255,255,255,0.03)",
          borderStyle: "dashed",
        }}
        animate={{ rotate: -360 }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      >
        {/* Dot on ring 2 */}
        <motion.div
          className="absolute w-1 h-1 rounded-full"
          style={{
            right: 0,
            top: "50%",
            marginRight: -2,
            marginTop: -2,
            background: xray ? "rgba(255,167,38,0.7)" : "rgba(255,255,255,0.2)",
          }}
        />
      </motion.div>

      <motion.div
        style={{
          width: size,
          height: size,
          transformStyle: "preserve-3d",
          rotateX: springX,
          rotateY: springY,
        }}
        className="relative"
      >
        {/* Faces */}
        {faces.map((face, i) => (
          <motion.div
            key={i}
            animate={{
              opacity: faceOpacity ?? (i === 0 ? 0.06 : i === 4 ? 0.08 : 0.03),
              borderColor: xray
                ? `rgba(255,167,38,0.6)`
                : accentColor,
              backgroundColor: xray
                ? "rgba(255,140,0,0.03)"
                : i === 4 ? "rgba(255,255,255,0.03)" : "transparent",
            }}
            transition={{ duration: 0.45 }}
            style={{
              position: "absolute",
              width: size,
              height: size,
              transform: face.transform,
              backfaceVisibility: "hidden",
              border: "1px solid",
              backdropFilter: "blur(2px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {i === 0 && !xray && (
              <div className="flex flex-col items-center gap-1">
                <span className="font-mono text-[9px] text-white/25 tracking-[0.3em] uppercase">
                  {label}
                </span>
                {sublabel && (
                  <span className="font-mono text-[7px] text-white/12 tracking-wider">
                    {sublabel}
                  </span>
                )}
              </div>
            )}
            {i === 4 && !xray && (
              <div style={{ width: "55%", height: "55%", border: "1px solid rgba(255,255,255,0.06)" }} />
            )}
            {i === 5 && !xray && (
              <div style={{ width: "30%", height: "30%", border: "1px solid rgba(255,255,255,0.04)", borderRadius: "50%" }} />
            )}
          </motion.div>
        ))}

        {/* Full wireframe edges — all 12 edges of the cube */}
        {[
          /* Front face edges */
          { transform: `translateZ(${half}px) translateY(-${half}px)`, w: size, h: 1 },
          { transform: `translateZ(${half}px) translateY(${half - 1}px)`, w: size, h: 1 },
          { transform: `translateZ(${half}px) translateX(-${half}px) rotateZ(90deg)`, w: size, h: 1 },
          { transform: `translateZ(${half}px) translateX(${half - 1}px) rotateZ(90deg)`, w: size, h: 1 },
          /* Back face edges */
          { transform: `rotateY(180deg) translateZ(${half}px) translateY(-${half}px)`, w: size, h: 1 },
          { transform: `rotateY(180deg) translateZ(${half}px) translateY(${half - 1}px)`, w: size, h: 1 },
          /* Side depth edges */
          { transform: `rotateY(90deg) translateZ(${half}px) translateY(-${half}px)`, w: size, h: 1 },
          { transform: `rotateY(90deg) translateZ(${half}px) translateY(${half - 1}px)`, w: size, h: 1 },
        ].map((edge, i) => (
          <motion.div
            key={`edge-${i}`}
            animate={{
              opacity: xray ? 0.95 : 0.14,
              backgroundColor: xray ? "#FFA726" : edgeColor,
            }}
            transition={{ duration: 0.45 }}
            style={{
              position: "absolute",
              width: edge.w,
              height: edge.h,
              transform: edge.transform,
            }}
          />
        ))}

        {/* Corner dots (8 corners) */}
        {[
          [half, half, half], [-half, half, half], [half, -half, half], [-half, -half, half],
          [half, half, -half], [-half, half, -half], [half, -half, -half], [-half, -half, -half],
        ].map(([x, y, z], i) => (
          <motion.div
            key={`corner-${i}`}
            animate={{
              opacity: xray ? 1 : 0.3,
              backgroundColor: xray ? "#FFB74D" : "rgba(255,255,255,0.4)",
              boxShadow: xray ? "0 0 6px rgba(255,167,38,0.8)" : "none",
            }}
            transition={{ duration: 0.45 }}
            style={{
              position: "absolute",
              width: 3,
              height: 3,
              left: "50%",
              top: "50%",
              marginLeft: -1.5,
              marginTop: -1.5,
              borderRadius: "50%",
              transform: `translate3d(${x}px, ${y}px, ${z}px)`,
            }}
          />
        ))}

        {/* X-ray inner beans */}
        <AnimatePresence>
          {xray && beans.map((bean) => (
            <motion.div
              key={bean.id}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0.5, 0.9, 0.5],
                scale: [0.85, 1.2, 0.85],
                x: [bean.x, bean.x + 10, bean.x - 6, bean.x],
                y: [bean.y, bean.y - 12, bean.y + 5, bean.y],
              }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{
                opacity: { duration: bean.dur, repeat: Infinity, delay: bean.delay },
                scale: { duration: bean.dur * 0.85, repeat: Infinity, delay: bean.delay },
                x: { duration: bean.dur * 1.3, repeat: Infinity, ease: "easeInOut", delay: bean.delay },
                y: { duration: bean.dur, repeat: Infinity, ease: "easeInOut", delay: bean.delay },
              }}
              style={{
                position: "absolute",
                width: bean.size,
                height: bean.size * 0.65,
                left: "50%",
                top: "50%",
                marginLeft: -bean.size / 2,
                marginTop: -bean.size * 0.325,
                borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
                background: "radial-gradient(ellipse at 35% 35%, rgba(255,190,90,0.95), rgba(120,60,10,0.88))",
                boxShadow: "0 0 10px rgba(255,150,30,0.5), inset 0 0 4px rgba(255,220,80,0.3)",
                transform: `translate3d(${bean.x}px, ${bean.y}px, ${bean.z}px)`,
                pointerEvents: "none",
              }}
            />
          ))}
        </AnimatePresence>

        {/* X-ray inner glow core */}
        <AnimatePresence>
          {xray && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [0.3, 0.65, 0.3], scale: [0.9, 1.15, 0.9] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              style={{
                position: "absolute",
                width: size * 0.6,
                height: size * 0.6,
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(255,140,0,0.22) 0%, transparent 70%)",
                filter: "blur(14px)",
                pointerEvents: "none",
              }}
            />
          )}
        </AnimatePresence>
      </motion.div>

      {/* X-ray status indicator */}
      <AnimatePresence>
        {xray && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="absolute bottom-1 left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-widest uppercase flex items-center gap-1.5"
            style={{ color: "rgba(255,167,38,0.7)" }}
          >
            <motion.span
              className="w-1.5 h-1.5 rounded-full inline-block"
              style={{ background: "#FFA726" }}
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 0.9, repeat: Infinity }}
            />
            X-RAY ACTIVE
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hover hint when not in xray mode */}
      <AnimatePresence>
        {hovered && !xray && xrayOnHover && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute bottom-1 left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-widest uppercase"
            style={{ color: "rgba(255,255,255,0.2)" }}
          >
            scanning...
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
