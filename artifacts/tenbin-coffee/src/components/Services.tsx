import { useRef, useState, useEffect, useCallback } from "react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";

function useSectionCursor(ref: React.RefObject<HTMLElement | null>) {
  const raw = useRef({ x: 0.5, y: 0.5 });
  const cx = useMotionValue(0.5);
  const cy = useMotionValue(0.5);
  const sx = useSpring(cx, { stiffness: 40, damping: 18 });
  const sy = useSpring(cy, { stiffness: 40, damping: 18 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      raw.current = {
        x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
        y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
      };
      cx.set(raw.current.x);
      cy.set(raw.current.y);
    };
    el.addEventListener("mousemove", onMove);
    return () => el.removeEventListener("mousemove", onMove);
  }, [cx, cy, ref]);

  return { sx, sy, raw };
}

function ParticleField({ cursorX, cursorY }: { cursorX: React.MutableRefObject<{ x: number; y: number }> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cols = 18, rows = 10;
    type Particle = {
      ox: number; oy: number; x: number; y: number;
      vx: number; vy: number; size: number; alpha: number;
    };
    let particles: Particle[] = [];

    const init = () => {
      const W = canvas.offsetWidth, H = canvas.offsetHeight;
      canvas.width = W; canvas.height = H;
      particles = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ox = (c / (cols - 1)) * W;
          const oy = (r / (rows - 1)) * H;
          particles.push({ ox, oy, x: ox, y: oy, vx: 0, vy: 0, size: 1.2, alpha: 0.25 + Math.random() * 0.2 });
        }
      }
    };

    init();

    let raf: number;
    const tick = () => {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      const mx = cursorX.current.x * W;
      const my = cursorX.current.y * H;
      const repelRadius = 80;

      particles.forEach((p) => {
        const dx = p.x - mx, dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < repelRadius) {
          const force = (repelRadius - dist) / repelRadius;
          p.vx += (dx / dist) * force * 3.5;
          p.vy += (dy / dist) * force * 3.5;
        }
        p.vx += (p.ox - p.x) * 0.06;
        p.vy += (p.oy - p.y) * 0.06;
        p.vx *= 0.8; p.vy *= 0.8;
        p.x += p.vx; p.y += p.vy;

        const displaced = Math.min(Math.sqrt((p.x - p.ox) ** 2 + (p.y - p.oy) ** 2) / repelRadius, 1);
        const r = Math.round(255);
        const g = Math.round(167 + displaced * 60);
        const b = Math.round(38 * (1 - displaced) + displaced * 255);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size + displaced * 1.5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${p.alpha + displaced * 0.5})`;
        ctx.fill();

        if (displaced > 0.1) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.ox, p.oy);
          ctx.strokeStyle = `rgba(255,167,38,${displaced * 0.12})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const ro = new ResizeObserver(init);
    ro.observe(canvas);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, [cursorX]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%";
function GlitchText({ text, className, style }: { text: string; className?: string; style?: React.CSSProperties }) {
  const [display, setDisplay] = useState(text);
  const inView = useRef(false);

  const scramble = useCallback(() => {
    let iter = 0;
    const id = setInterval(() => {
      setDisplay(text.split("").map((ch, i) =>
        i < iter ? ch : ch === " " ? " " : CHARS[Math.floor(Math.random() * CHARS.length)]
      ).join(""));
      iter += 0.35;
      if (iter >= text.length) { clearInterval(id); setDisplay(text); }
    }, 30);
  }, [text]);

  return (
    <motion.span
      className={className}
      style={{ fontFamily: "monospace", ...style }}
      onViewportEnter={() => { if (!inView.current) { inView.current = true; scramble(); } }}
      onMouseEnter={scramble}
    >
      {display}
    </motion.span>
  );
}

function MagneticBadge({
  children, style, delay = 0, floatAmp = 7,
  sectionCursor,
  anchorFrac,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  delay?: number;
  floatAmp?: number;
  sectionCursor: { sx: ReturnType<typeof useSpring>; sy: ReturnType<typeof useSpring> };
  anchorFrac: { x: number; y: number };
}) {
  const mx = useTransform(sectionCursor.sx, [0, 1], [(anchorFrac.x - 0.5) * -24, (anchorFrac.x - 0.5) * 24]);
  const my = useTransform(sectionCursor.sy, [0, 1], [(anchorFrac.y - 0.5) * -18, (anchorFrac.y - 0.5) * 18]);

  return (
    <motion.div
      className="absolute pointer-events-none select-none z-30"
      style={{ ...style, x: mx, y: my }}
      animate={{ translateY: [0, -floatAmp, 0] }}
      transition={{ duration: 3.5 + delay, repeat: Infinity, ease: "easeInOut", delay }}
    >
      {children}
    </motion.div>
  );
}

function Corner({ pos, active }: { pos: "tl" | "tr" | "bl" | "br"; active?: boolean }) {
  const map = {
    tl: "top-0 left-0 border-t border-l",
    tr: "top-0 right-0 border-t border-r",
    bl: "bottom-0 left-0 border-b border-l",
    br: "bottom-0 right-0 border-b border-r",
  };
  return (
    <motion.div
      className={`absolute w-6 h-6 pointer-events-none transition-all duration-300 ${map[pos]}`}
      style={{ borderColor: active ? "rgba(255,167,38,1)" : "rgba(255,167,38,0.5)" }}
      animate={{ opacity: [1, 0.35, 1], scale: active ? [1, 1.2, 1] : 1 }}
      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: pos === "tl" || pos === "br" ? 0 : 1 }}
    />
  );
}

function HoloFrame({
  cursorSX, cursorSY,
}: {
  cursorSX: ReturnType<typeof useSpring>;
  cursorSY: ReturnType<typeof useSpring>;
}) {
  const layers = [
    { depth: 1, color: "rgba(255,167,38,0.08)", blur: 0 },
    { depth: 2, color: "rgba(0,229,255,0.05)", blur: 0 },
    { depth: 3, color: "rgba(255,167,38,0.04)", blur: 0 },
  ];

  return (
    <>
      {layers.map((l, i) => {
        const tx = useTransform(cursorSX, [0, 1], [-l.depth * 5, l.depth * 5]);
        const ty = useTransform(cursorSY, [0, 1], [-l.depth * 4, l.depth * 4]);
        return (
          <motion.div
            key={i}
            className="absolute inset-0 pointer-events-none border"
            style={{ borderColor: l.color, x: tx, y: ty, zIndex: -i - 1 }}
          />
        );
      })}
    </>
  );
}

function DropZone({
  onFile, cursorSX, cursorSY,
}: {
  onFile: (url: string) => void;
  cursorSX: ReturnType<typeof useSpring>;
  cursorSY: ReturnType<typeof useSpring>;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [burst, setBurst] = useState(false);
  const [pct, setPct] = useState(0);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const tick = () => { setPct((p) => (p + 0.5) % 101); frameRef.current = requestAnimationFrame(tick); };
    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, []);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("video/")) return;
    setBurst(true);
    setTimeout(() => setBurst(false), 600);
    onFile(URL.createObjectURL(file));
  };

  const r = 50, circ = 2 * Math.PI * r;
  const dash = circ * (pct / 100);

  /* Cursor-driven inner glow position */
  const glowX = useTransform(cursorSX, [0, 1], ["15%", "85%"]);
  const glowY = useTransform(cursorSY, [0, 1], ["15%", "85%"]);

  return (
    <motion.div
      className="w-full aspect-video relative flex flex-col items-center justify-center cursor-pointer overflow-hidden"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
      onClick={() => inputRef.current?.click()}
      style={{
        background: "rgba(255,255,255,0.012)",
        borderWidth: "1px", borderStyle: "solid",
        borderColor: dragging ? "rgba(255,167,38,0.7)" : "rgba(255,255,255,0.07)",
        transition: "border-color 0.25s, background 0.25s",
      } as React.CSSProperties}
    >
      <input ref={inputRef} type="file" accept="video/*" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />

      {/* Dot grid */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: "radial-gradient(circle, rgba(255,167,38,0.18) 1px, transparent 1px)",
        backgroundSize: "32px 32px",
        opacity: dragging ? 0.7 : 0.25,
        transition: "opacity 0.3s",
      }} />

      {/* Cursor-following inner glow */}
      <motion.div
        className="absolute pointer-events-none rounded-full"
        style={{
          width: 240, height: 240,
          left: glowX, top: glowY,
          translateX: "-50%", translateY: "-50%",
          background: "radial-gradient(circle, rgba(255,167,38,0.08) 0%, transparent 70%)",
        }}
      />

      {/* Rotating dual rings */}
      <div className="relative mb-6" style={{ width: 128, height: 128 }}>
        <svg width={128} height={128} className="absolute inset-0" style={{ transform: "rotate(-90deg)" }}>
          <circle cx={64} cy={64} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
          <circle cx={64} cy={64} r={r} fill="none" stroke="rgba(255,167,38,0.6)" strokeWidth={1.5}
            strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round" />
        </svg>
        {/* Counter-rotating outer ring */}
        <motion.svg width={128} height={128} className="absolute inset-0"
          animate={{ rotate: -360 }} transition={{ duration: 12, repeat: Infinity, ease: "linear" }}>
          {[0, 90, 180, 270].map((deg, i) => (
            <circle key={i} cx={64 + 58 * Math.cos((deg * Math.PI) / 180)}
              cy={64 + 58 * Math.sin((deg * Math.PI) / 180)}
              r={2} fill="rgba(255,167,38,0.4)" />
          ))}
          <circle cx={64} cy={64} r={58} fill="none" stroke="rgba(255,167,38,0.08)" strokeWidth={1} strokeDasharray="4 8" />
        </motion.svg>

        {/* Burst flash */}
        <AnimatePresence>
          {burst && (
            <motion.div className="absolute inset-0 rounded-full"
              style={{ background: "radial-gradient(circle,rgba(255,167,38,0.8),transparent 70%)" }}
              initial={{ scale: 0.5, opacity: 1 }}
              animate={{ scale: 2.5, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
            />
          )}
        </AnimatePresence>

        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ scale: dragging ? [1.2, 1.4, 1.2] : [1, 1.1, 1], opacity: dragging ? 1 : [0.7, 1, 0.7] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <svg width={30} height={30} viewBox="0 0 24 24" fill={dragging ? "#FFA726" : "rgba(255,167,38,0.8)"}>
              <polygon points="5,3 19,12 5,21" />
            </svg>
          </motion.div>
        </div>
      </div>

      <motion.p
        className="font-mono text-sm tracking-[0.22em] uppercase mb-1"
        animate={{ color: dragging ? "#FFA726" : "rgba(255,255,255,0.45)" }}
      >
        {dragging ? "Release to Load" : "Drop Video File"}
      </motion.p>
      <p className="font-mono text-[10px] text-white/22 tracking-widest">MP4 · MOV · WEBM · Click to Browse</p>

      {/* Horizontal scan */}
      <motion.div className="absolute left-0 right-0 h-px pointer-events-none"
        style={{ background: "linear-gradient(90deg,transparent,rgba(255,167,38,0.3),transparent)" }}
        animate={{ top: ["0%", "100%"] }} transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }} />
      {/* Vertical scan */}
      <motion.div className="absolute top-0 bottom-0 w-px pointer-events-none"
        style={{ background: "linear-gradient(180deg,transparent,rgba(255,167,38,0.15),transparent)" }}
        animate={{ left: ["0%", "100%"] }} transition={{ duration: 5, repeat: Infinity, ease: "linear", delay: 1 }} />
    </motion.div>
  );
}

function VideoPlayer({
  src, onClear,
  cursorSX, cursorSY,
}: {
  src: string; onClear: () => void;
  cursorSX: ReturnType<typeof useSpring>;
  cursorSY: ReturnType<typeof useSpring>;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const lx = useMotionValue(0.5), ly = useMotionValue(0.5);
  const slx = useSpring(lx, { stiffness: 80, damping: 22 });
  const sly = useSpring(ly, { stiffness: 80, damping: 22 });
  const rotateX = useTransform(sly, [0, 1], [5, -5]);
  const rotateY = useTransform(slx, [0, 1], [-5, 5]);

  /* Holographic shimmer follows cursor */
  const shimX = useTransform(slx, [0, 1], ["0%", "100%"]);
  const shimY = useTransform(sly, [0, 1], ["0%", "100%"]);

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    lx.set((e.clientX - r.left) / r.width);
    ly.set((e.clientY - r.top) / r.height);
  };

  return (
    <motion.div ref={ref} className="w-full aspect-video relative"
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: "1000px" }}
      onMouseMove={onMove} onMouseLeave={() => { lx.set(0.5); ly.set(0.5); }}>
      <video src={src} controls className="w-full h-full object-cover block" style={{ background: "#000" }} />
      {/* Holographic overlay */}
      <motion.div className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at ${shimX} ${shimY}, rgba(255,167,38,0.06) 0%, rgba(0,229,255,0.03) 40%, transparent 70%)`,
          mixBlendMode: "screen",
        }} />
      <button onClick={onClear}
        className="absolute top-3 right-3 z-30 font-mono text-[10px] px-3 py-1 transition-all duration-200 hover:scale-105"
        style={{ background: "rgba(0,0,0,0.7)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.5)" }}
        onMouseEnter={e => { e.currentTarget.style.color = "#fff"; e.currentTarget.style.borderColor = "rgba(255,167,38,0.5)"; }}
        onMouseLeave={e => { e.currentTarget.style.color = "rgba(255,255,255,0.5)"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.12)"; }}
      >
        × CLEAR
      </button>
    </motion.div>
  );
}

function FlipStatChip({ label, value, accent, detail, delay }: {
  label: string; value: string; accent: string; detail: string; delay: number;
}) {
  const [flipped, setFlipped] = useState(false);
  return (
    <motion.div className="font-mono cursor-pointer select-none" style={{ perspective: "600px" }}
      initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ duration: 0.5, delay }}
      onClick={() => setFlipped((f) => !f)}>
      <motion.div style={{ rotateY: flipped ? 180 : 0, transformStyle: "preserve-3d", position: "relative", minHeight: 68 }}
        transition={{ type: "spring", stiffness: 160, damping: 20 }}>
        {/* Front */}
        <div className="absolute inset-0 px-4 py-3 flex flex-col justify-center"
          style={{ border: `1px solid ${accent}28`, background: `${accent}0A`, backfaceVisibility: "hidden" }}>
          <div className="text-xl font-medium tracking-wider" style={{ color: accent }}>{value}</div>
          <div className="text-[10px] tracking-widest uppercase mt-0.5" style={{ color: "rgba(255,255,255,0.28)" }}>{label}</div>
          <div className="absolute bottom-0 left-0 h-px w-full" style={{ background: `linear-gradient(90deg,transparent,${accent}50,transparent)` }} />
          <span className="absolute top-2 right-3 font-mono text-[8px] tracking-widest" style={{ color: `${accent}60` }}>TAP ↻</span>
        </div>
        {/* Back */}
        <div className="absolute inset-0 px-4 py-3 flex items-center justify-center"
          style={{ border: `1px solid ${accent}50`, background: `${accent}14`, backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}>
          <p className="font-mono text-[10px] leading-relaxed tracking-wider text-center" style={{ color: `${accent}CC` }}>{detail}</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

function WaveBar({ pct, color, label, animate: shouldAnimate }: { pct: number; color: string; label: string; animate: boolean }) {
  const bars = 20;
  return (
    <div>
      <div className="flex justify-between items-center mb-1.5">
        <span className="font-mono text-[9px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.28)" }}>{label}</span>
        <span className="font-mono text-[9px]" style={{ color }}>{pct}%</span>
      </div>
      {shouldAnimate ? (
        <div className="flex gap-0.5 items-end h-4">
          {Array.from({ length: bars }).map((_, i) => (
            <motion.div key={i} className="flex-1 rounded-sm"
              style={{ background: color, opacity: (i / bars) < pct / 100 ? 0.8 : 0.08 }}
              animate={{ height: [(4 + Math.random() * 12) + "px", (2 + Math.random() * 14) + "px"] }}
              transition={{ duration: 0.25 + Math.random() * 0.3, repeat: Infinity, ease: "easeInOut", delay: i * 0.02 }}
            />
          ))}
        </div>
      ) : (
        <div className="h-px w-full" style={{ background: "rgba(255,255,255,0.06)" }}>
          <motion.div className="h-px" style={{ background: `linear-gradient(90deg,${color},${color}50)` }}
            initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} />
        </div>
      )}
    </div>
  );
}

const READOUT_CYCLES = {
  "TEMP": ["196.4°C", "198.1°C", "194.8°C", "197.3°C"],
  "HUMIDITY": ["62%", "58%", "65%", "61%"],
  "ELEVATION": ["1820m", "1760m", "1900m", "1840m"],
};

function DataReadout({ label, values }: { label: keyof typeof READOUT_CYCLES; values: string[] }) {
  const [idx, setIdx] = useState(0);
  return (
    <motion.div className="flex items-center justify-between px-3 py-2 cursor-pointer"
      style={{ border: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.015)" }}
      onClick={() => setIdx((i) => (i + 1) % values.length)}
      whileHover={{ borderColor: "rgba(255,167,38,0.3)", background: "rgba(255,167,38,0.04)" }}
      transition={{ duration: 0.2 }}>
      <span className="font-mono text-[9px] tracking-widest uppercase text-white/30">{label}</span>
      <AnimatePresence mode="wait">
        <motion.span key={idx} className="font-mono text-[11px] tracking-wider"
          style={{ color: "#FFA726" }}
          initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
          transition={{ duration: 0.2 }}>
          {values[idx]}
        </motion.span>
      </AnimatePresence>
    </motion.div>
  );
}

const STATS = [
  { label: "Roast Precision", value: "±0.2°C", accent: "#FFA726", detail: "PID feedback loop maintains ±0.2°C across the entire Maillard window." },
  { label: "Batch Accuracy",  value: "99.8%",  accent: "#FFB74D", detail: "Defect rate below 0.2% across 50,000+ beans sampled per batch." },
  { label: "Beans / Batch",   value: "10K+",   accent: "#C77800", detail: "Each run processes 10,000–12,000 beans through our custom drum roaster." },
  { label: "TLS Encryption",  value: "256-bit", accent: "#FFA726", detail: "AES-256-GCM. Card data is tokenised and never stored on our servers." },
];
const BARS = [
  { label: "Arabica Grade", pct: 94, color: "#FFA726" },
  { label: "Origin Purity", pct: 100, color: "#FFB74D" },
  { label: "Roast Curve",   pct: 88, color: "#C77800" },
];

export function Services() {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const cursor = useSectionCursor(sectionRef as React.RefObject<HTMLElement>);

  /* Parallax for the whole video column */
  const panX = useTransform(cursor.sx, [0, 1], [-8, 8]);
  const panY = useTransform(cursor.sy, [0, 1], [-5, 5]);

  return (
    <section id="services" ref={sectionRef}
      className="py-28 px-6 md:px-14 max-w-[1600px] mx-auto w-full relative z-10 overflow-visible">

      {/* ── Section header ── */}
      <motion.div className="mb-14"
        initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} transition={{ duration: 0.7 }}>
        <span className="font-mono text-[10px] tracking-[0.3em] text-white/30 uppercase block mb-3">
          PRODUCTION · TUTORIAL
        </span>
        <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-white">
          <GlitchText text="TEST-SHOP" style={{ color: "transparent", WebkitTextStroke: "1px rgba(255,167,38,0.65)" }} />
        </h2>
      </motion.div>

      {/* ── Main layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-12 items-start">

        {/* ── Video column with parallax pan ── */}
        <motion.div className="relative" style={{ x: panX, y: panY }}
          initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>

          {/* Particle field behind everything */}
          <div className="absolute inset-0 z-0 pointer-events-none" style={{ margin: "-40px" }}>
            <ParticleField cursorX={cursor.raw} />
          </div>

          {/* Holographic depth ghost frames */}
          <div className="relative z-10">
            <HoloFrame cursorSX={cursor.sx} cursorSY={cursor.sy} />

            {/* Gradient border shell */}
            <div className="p-px" style={{ background: "linear-gradient(135deg,rgba(255,167,38,0.3),rgba(255,255,255,0.03),rgba(0,229,255,0.08),rgba(255,167,38,0.15))" }}>
              <div className="relative overflow-hidden" style={{ background: "#080706" }}>
                <Corner pos="tl" active={!!videoSrc} />
                <Corner pos="tr" active={!!videoSrc} />
                <Corner pos="bl" active={!!videoSrc} />
                <Corner pos="br" active={!!videoSrc} />

                <AnimatePresence mode="wait">
                  {videoSrc ? (
                    <motion.div key="video" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.4 }}>
                      <VideoPlayer src={videoSrc} onClear={() => setVideoSrc(null)} cursorSX={cursor.sx} cursorSY={cursor.sy} />
                    </motion.div>
                  ) : (
                    <motion.div key="drop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                      <DropZone onFile={setVideoSrc} cursorSX={cursor.sx} cursorSY={cursor.sy} />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* HUD bar */}
                <div className="flex items-center justify-between px-4 py-2 border-t" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                  <div className="flex items-center gap-3">
                    {["#FFA726", "#FFB74D", "#C77800"].map((c, i) => (
                      <motion.div key={i} className="w-1.5 h-1.5 rounded-full" style={{ background: c }}
                        animate={{ opacity: [1, 0.25, 1] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.45 }} />
                    ))}
                    <span className="font-mono text-[10px] text-white/22 tracking-widest uppercase">
                      {videoSrc ? "PLAYBACK ACTIVE" : "AWAITING INPUT"}
                    </span>
                  </div>
                  <motion.span className="font-mono text-[10px] text-white/18 tracking-widest"
                    animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1.6, repeat: Infinity }}>
                    ● REC
                  </motion.span>
                </div>
              </div>
            </div>

            {/* Bottom meta */}
            <div className="mt-3 flex items-center justify-between px-1">
              <span className="font-mono text-[10px] text-white/18 tracking-widest uppercase">Production · Single Origin · Tutorial</span>
              <motion.span className="font-mono text-[10px] tracking-widest" style={{ color: "rgba(255,167,38,0.4)" }}
                animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 2.2, repeat: Infinity }}>
                ● LIVE
              </motion.span>
            </div>
          </div>

          {/* ── Magnetic floating badges ── */}
          <MagneticBadge style={{ top: -22, left: 16 }} delay={0} anchorFrac={{ x: 0.1, y: 0.05 }} sectionCursor={cursor}>
            <div className="font-mono text-[9px] px-3 py-1.5 tracking-widest uppercase whitespace-nowrap"
              style={{ border: "1px solid rgba(255,167,38,0.4)", color: "rgba(255,167,38,0.9)", background: "rgba(8,7,6,0.92)", boxShadow: "0 0 12px rgba(255,167,38,0.1)" }}>
              ◈ PRECISION_ROAST · v2.6
            </div>
          </MagneticBadge>

          <MagneticBadge style={{ bottom: 52, right: -20 }} delay={1.1} floatAmp={9} anchorFrac={{ x: 0.95, y: 0.8 }} sectionCursor={cursor}>
            <div className="font-mono text-[9px] px-3 py-1.5 tracking-widest whitespace-nowrap"
              style={{ border: "1px solid rgba(0,229,255,0.2)", color: "rgba(0,229,255,0.6)", background: "rgba(8,7,6,0.92)" }}>
              TEMP · 196.4°C
            </div>
          </MagneticBadge>

          <MagneticBadge style={{ top: "38%", left: -30 }} delay={0.6} floatAmp={5} anchorFrac={{ x: 0.05, y: 0.5 }} sectionCursor={cursor}>
            <div className="font-mono text-[9px] px-3 py-1.5 tracking-widest whitespace-nowrap"
              style={{ border: "1px solid rgba(255,167,38,0.22)", color: "rgba(255,167,38,0.55)", background: "rgba(8,7,6,0.92)" }}>
              HUMIDITY · 62%
            </div>
          </MagneticBadge>

          <MagneticBadge style={{ top: "18%", right: -18 }} delay={1.8} floatAmp={6} anchorFrac={{ x: 0.92, y: 0.2 }} sectionCursor={cursor}>
            <div className="font-mono text-[9px] px-3 py-1.5 tracking-widest whitespace-nowrap"
              style={{ border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.3)", background: "rgba(8,7,6,0.92)" }}>
              1820m ELEVATION
            </div>
          </MagneticBadge>
        </motion.div>

        {/* ── Right sidebar ── */}
        <div className="flex flex-col gap-4">
          <motion.p className="font-mono text-xs text-white/32 leading-relaxed tracking-wider mb-1"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.15 }}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore.
          </motion.p>

          {/* Interactive readouts */}
          <div className="space-y-1.5 mb-2">
            {(Object.entries(READOUT_CYCLES) as [keyof typeof READOUT_CYCLES, string[]][]).map(([k, v]) => (
              <DataReadout key={k} label={k} values={v} />
            ))}
          </div>

          {/* Flip stat chips */}
          <div className="space-y-2.5">
            {STATS.map((s, i) => (
              <FlipStatChip key={i} label={s.label} value={s.value} accent={s.accent} detail={s.detail} delay={0.1 + i * 0.08} />
            ))}
          </div>

          {/* Waveform bars (animate when video is playing) */}
          <div className="mt-3 space-y-3.5">
            {BARS.map((b, i) => (
              <WaveBar key={i} pct={b.pct} color={b.color} label={b.label} animate={!!videoSrc} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
