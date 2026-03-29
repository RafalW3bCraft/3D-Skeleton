import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

const links = {
  Shop: ["All Roasts", "Subscriptions", "Gift Cards"],
  Support: ["FAQ", "Shipping", "Contact"],
};

const TICKER_WORDS = [
  "PRECISION ROASTED",
  "SINGLE ORIGIN",
  "ALTITUDE FARMED",
  "ZERO COMPROMISE",
  "ETHICALLY SOURCED",
  "SEALED IN A CUBE",
  "TENBIN COFFEE",
];

/* ─── Infinite 3D perspective ticker ─── */
function FooterTicker() {
  const repeated = [...TICKER_WORDS, ...TICKER_WORDS, ...TICKER_WORDS, ...TICKER_WORDS];
  return (
    <div
      className="w-full overflow-hidden py-4 border-y"
      style={{
        borderColor: "rgba(255,255,255,0.05)",
        background: "linear-gradient(90deg, transparent, rgba(255,167,38,0.03) 50%, transparent)",
      }}
    >
      <motion.div
        className="flex gap-8 whitespace-nowrap w-max"
        animate={{ x: ["0%", "-25%"] }}
        transition={{ duration: 32, ease: "linear", repeat: Infinity }}
        style={{ perspective: 600, perspectiveOrigin: "center" }}
      >
        {repeated.map((word, i) => (
          <span key={i} className="flex items-center gap-8">
            <motion.span
              className="font-mono text-[10px] tracking-[0.3em] uppercase"
              style={{ color: i % 7 === 0 ? "rgba(255,167,38,0.35)" : i % 7 === 3 ? "rgba(0,229,255,0.25)" : "rgba(255,255,255,0.18)" }}
            >
              {word}
            </motion.span>
            <span
              className="w-1 h-1 rounded-full flex-shrink-0"
              style={{ background: i % 3 === 0 ? "rgba(255,167,38,0.4)" : "rgba(0,229,255,0.3)" }}
            />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* ─── 3D animated mesh grid ─── */
function MeshGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    const cols = 14;
    const rows = 6;

    const tick = () => {
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      t += 0.008;

      const cellW = W / cols;
      const cellH = H / rows;

      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const bx = c * cellW;
          const by = r * cellH;
          const wave = Math.sin(c * 0.5 + t) * 8 + Math.sin(r * 0.8 + t * 1.3) * 6;
          const x = bx;
          const y = by + wave;

          const nx = (c + 1) * cellW;
          const nwy = Math.sin((c + 1) * 0.5 + t) * 8 + Math.sin(r * 0.8 + t * 1.3) * 6;
          const ny = by + nwy;

          const dnx = c * cellW;
          const dnwy = Math.sin(c * 0.5 + t) * 8 + Math.sin((r + 1) * 0.8 + t * 1.3) * 6;
          const dny = (r + 1) * cellH + dnwy;

          const dist = Math.abs(Math.sin(c * 0.4 + r * 0.6 + t));
          const alpha = 0.04 + dist * 0.12;

          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(nx, ny);
          ctx.strokeStyle = `rgba(255,167,38,${alpha * 0.7})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(dnx, dny);
          ctx.strokeStyle = `rgba(0,229,255,${alpha * 0.5})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();

          if (dist > 0.85) {
            ctx.beginPath();
            ctx.arc(x, y, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255,167,38,${dist * 0.5})`;
            ctx.fill();
          }
        }
      }

      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ opacity: 0.6 }}
    />
  );
}

/* ─── 3D rotating cube centerpiece ─── */
function Cube3D() {
  const faces = [
    { transform: "rotateY(0deg) translateZ(28px)", bg: "rgba(255,167,38,0.06)" },
    { transform: "rotateY(180deg) translateZ(28px)", bg: "rgba(0,229,255,0.04)" },
    { transform: "rotateY(90deg) translateZ(28px)", bg: "rgba(255,167,38,0.04)" },
    { transform: "rotateY(-90deg) translateZ(28px)", bg: "rgba(0,229,255,0.06)" },
    { transform: "rotateX(90deg) translateZ(28px)", bg: "rgba(255,255,255,0.03)" },
    { transform: "rotateX(-90deg) translateZ(28px)", bg: "rgba(255,167,38,0.05)" },
  ];

  return (
    <div style={{ perspective: 300 }} className="flex items-center justify-center w-14 h-14">
      <motion.div
        style={{ transformStyle: "preserve-3d", width: 56, height: 56, position: "relative" }}
        animate={{ rotateY: 360, rotateX: [0, 15, 0, -15, 0] }}
        transition={{ rotateY: { duration: 8, repeat: Infinity, ease: "linear" }, rotateX: { duration: 6, repeat: Infinity, ease: "easeInOut" } }}
      >
        {faces.map((face, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: 56,
              height: 56,
              transform: face.transform,
              background: face.bg,
              border: "1px solid rgba(255,167,38,0.15)",
              backdropFilter: "blur(4px)",
            }}
          />
        ))}
        {/* Inner glow */}
        <div
          style={{
            position: "absolute",
            inset: 8,
            background: "radial-gradient(circle, rgba(255,167,38,0.15) 0%, transparent 70%)",
            borderRadius: "50%",
          }}
        />
      </motion.div>
    </div>
  );
}

/* ─── Depth particles ─── */
function DepthParticle({ x, delay, dur, size, depth }: { x: number; delay: number; dur: number; size: number; depth: number }) {
  return (
    <motion.div
      className="absolute bottom-0 rounded-full pointer-events-none"
      style={{
        left: `${x}%`,
        width: size,
        height: size,
        background: depth > 0.5 ? "rgba(255,167,38,0.5)" : "rgba(0,229,255,0.3)",
        filter: `blur(${(1 - depth) * 2}px)`,
      }}
      animate={{ y: [0, -(60 + depth * 60)], opacity: [0, 0.8 * depth, 0], scale: [1, 1.5 + depth, 0.3] }}
      transition={{ duration: dur, delay, repeat: Infinity, ease: "easeOut" }}
    />
  );
}

/* ─── Holographic brand mark ─── */
function HoloBrand() {
  const chars = "TENBIN.COFFEE".split("");
  return (
    <div className="flex gap-0 justify-center select-none" style={{ perspective: 400 }}>
      {chars.map((ch, i) => (
        <motion.span
          key={i}
          className="font-mono text-xs tracking-widest inline-block"
          style={{ color: "rgba(255,255,255,0.06)" }}
          animate={{
            color: ["rgba(255,255,255,0.06)", "rgba(255,167,38,0.6)", "rgba(0,229,255,0.5)", "rgba(255,255,255,0.06)"],
            rotateY: [0, 10, 0],
            y: [0, -2, 0],
          }}
          transition={{ duration: 5, delay: i * 0.12, repeat: Infinity, ease: "easeInOut" }}
        >
          {ch}
        </motion.span>
      ))}
    </div>
  );
}

/* ─── Animated waveform ─── */
function RoastWave() {
  const points = 80;
  const W = 1000, H = 56;

  const buildPath = (offset: number, amp1: number, amp2: number) => {
    return Array.from({ length: points + 1 }, (_, i) => {
      const x = (i / points) * W;
      const y = H / 2
        + Math.sin((i / points) * Math.PI * 5 + offset) * amp1
        + Math.sin((i / points) * Math.PI * 9 + offset * 1.4) * amp2;
      return `${i === 0 ? "M" : "L"} ${x} ${y}`;
    }).join(" ");
  };

  const ref1 = useRef<SVGPathElement>(null);
  const ref2 = useRef<SVGPathElement>(null);
  const ref3 = useRef<SVGPathElement>(null);
  const frameRef = useRef<number>(0);
  const t = useRef(0);

  useEffect(() => {
    const tick = () => {
      t.current += 0.015;
      if (ref1.current) ref1.current.setAttribute("d", buildPath(t.current, 12, 5));
      if (ref2.current) ref2.current.setAttribute("d", buildPath(t.current + 1.2, 8, 4));
      if (ref3.current) ref3.current.setAttribute("d", buildPath(t.current + 2.4, 5, 3));
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  return (
    <div className="w-full overflow-hidden" style={{ height: 56 }}>
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="wg1" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#FFA726" stopOpacity="0" />
            <stop offset="30%" stopColor="#FFA726" stopOpacity="0.5" />
            <stop offset="70%" stopColor="#00e5ff" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#00e5ff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wg2" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#00e5ff" stopOpacity="0" />
            <stop offset="40%" stopColor="#00e5ff" stopOpacity="0.25" />
            <stop offset="60%" stopColor="#FFA726" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FFA726" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wg3" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#FFA726" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFA726" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#FFA726" stopOpacity="0" />
          </linearGradient>
          <filter id="waveBlur">
            <feGaussianBlur stdDeviation="0.8" />
          </filter>
        </defs>
        <path ref={ref3} fill="none" stroke="url(#wg3)" strokeWidth="3" filter="url(#waveBlur)" />
        <path ref={ref2} fill="none" stroke="url(#wg2)" strokeWidth="1.5" />
        <path ref={ref1} fill="none" stroke="url(#wg1)" strokeWidth="2" />
      </svg>
    </div>
  );
}

export function Footer() {
  const particles = [
    { x: 5, delay: 0, dur: 3.5, size: 2, depth: 0.9 },
    { x: 12, delay: 0.8, dur: 4, size: 1, depth: 0.4 },
    { x: 22, delay: 0.3, dur: 3, size: 3, depth: 1 },
    { x: 35, delay: 1.2, dur: 4.5, size: 1.5, depth: 0.6 },
    { x: 48, delay: 0.6, dur: 3.8, size: 2, depth: 0.8 },
    { x: 60, delay: 1.5, dur: 3.2, size: 1, depth: 0.3 },
    { x: 72, delay: 0.2, dur: 4.2, size: 2.5, depth: 0.95 },
    { x: 84, delay: 0.9, dur: 3.6, size: 1.5, depth: 0.5 },
    { x: 93, delay: 1.8, dur: 4, size: 2, depth: 0.7 },
  ];

  return (
    <footer className="w-full mt-16 relative overflow-hidden" style={{ background: "#070605" }}>

      {/* Top waveform */}
      <div className="border-t" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
        <RoastWave />
      </div>

      {/* Ticker */}
      <FooterTicker />

      {/* Main content */}
      <div className="max-w-[1600px] mx-auto px-6 md:px-14 pt-14 pb-10 relative min-h-[280px]">

        {/* Animated mesh background */}
        <MeshGrid />

        {/* Depth particles */}
        {particles.map((p, i) => (
          <DepthParticle key={i} {...p} />
        ))}

        {/* Ambient glow orbs */}
        <div className="absolute top-0 left-1/4 w-64 h-64 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(255,167,38,0.04) 0%, transparent 70%)", filter: "blur(40px)" }} />
        <div className="absolute bottom-0 right-1/3 w-48 h-48 rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(0,229,255,0.03) 0%, transparent 70%)", filter: "blur(30px)" }} />

        {/* Top row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-14 relative z-10">

          {/* Brand + cube */}
          <div className="col-span-2 flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <Cube3D />
              <motion.div
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <div className="flex items-baseline gap-1.5">
                  <span className="font-sans font-bold text-xl tracking-[0.18em] text-white"
                    style={{ textShadow: "0 0 20px rgba(255,167,38,0.2)" }}>TENBIN</span>
                  <span className="font-mono text-sm text-white/30">coffee</span>
                </div>
                <p className="font-mono text-[10px] tracking-[0.2em] uppercase mt-1"
                  style={{ color: "rgba(255,167,38,0.4)" }}>Precision. Origin. Cube.</p>
              </motion.div>
            </div>

            <motion.p
              className="text-white/35 text-xs leading-relaxed max-w-[240px]"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
            >
              Specialty coffee sealed in a 6×6×6 cube. For those who take it seriously.
            </motion.p>

            <div className="flex gap-5 mt-1">
              {["Twitter", "Instagram", "GitHub"].map((s, i) => (
                <motion.a
                  key={s}
                  href="#"
                  className="font-mono text-[10px] text-white/25 hover:text-amber-400 transition-colors tracking-widest uppercase"
                  whileHover={{ y: -2, scale: 1.05 }}
                  initial={{ opacity: 0, y: 8 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.25 + i * 0.08 }}
                >
                  {s}
                </motion.a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(links).map(([section, items], si) => (
            <motion.div
              key={section}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 + si * 0.12 }}
              style={{ perspective: 400 }}
            >
              <motion.span
                className="font-mono text-[9px] tracking-[0.3em] uppercase mb-4 block"
                style={{ color: "rgba(255,167,38,0.4)" }}
              >
                {section}
              </motion.span>
              <ul className="flex flex-col gap-2.5">
                {items.map((item, ii) => (
                  <motion.li
                    key={item}
                    whileHover={{ x: 4 }}
                    transition={{ duration: 0.15 }}
                  >
                    <a
                      href="#"
                      className="text-xs text-white/35 hover:text-white transition-colors duration-200 font-mono tracking-wide"
                    >
                      {item}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Holographic tagline */}
        <div className="mb-8 relative z-10">
          <HoloBrand />
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 border-t pt-6 relative z-10"
          style={{ borderColor: "rgba(255,255,255,0.05)" }}>
          <p className="font-mono text-[10px] text-white/20 tracking-wider">
            © 2026 TENBIN Labs · All rights reserved
          </p>
          <div className="flex gap-5 flex-wrap justify-center">
            {["Privacy", "Terms", "Cookies"].map((t) => (
              <a key={t} href="#"
                className="font-mono text-[10px] text-white/20 hover:text-white/50 transition-colors tracking-wide">
                {t}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
