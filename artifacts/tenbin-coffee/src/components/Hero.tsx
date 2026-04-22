import { useRef, useEffect, useState, useCallback } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Cube3D } from "@/components/Cube3D";
import { GlitchText } from "@/components/GlitchText";

function getTimeCopy(): { headline: string; sub: string } {
  const h = new Date().getHours();
  if (h >= 5 && h < 10)  return { headline: "Good morning — time for a light roast.", sub: "Start your day with our Yirgacheffe Natural. Bright fruit notes, jasmine finish, and a clean palate opener." };
  if (h >= 10 && h < 13) return { headline: "Mid-morning calls for something balanced.", sub: "Our Huila Washed is in full swing — red apple, caramel, and a buttery medium body to carry you through." };
  if (h >= 13 && h < 17) return { headline: "Afternoon slump? We've got a cure.", sub: "A shot of Sidama Espresso will reset the day. Intense crema, dark berry, a finish that lingers." };
  if (h >= 17 && h < 20) return { headline: "Evening is for slow brews.", sub: "Wind down with our Sumatra Mandheling in a French press. Cedar, dark chocolate, full body — no rush needed." };
  return { headline: "Night owls drink it dark.", sub: "Late and still going? Sumatra Mandheling cold brew, prepared last night, hitting just right." };
}

/* ── Particle grid background ── */
function NeuralGrid({ mouseX, mouseY }: { mouseX: number; mouseY: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: mouseX, y: mouseY });

  useEffect(() => {
    mouseRef.current = { x: mouseX, y: mouseY };
  }, [mouseX, mouseY]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    interface Node { x: number; y: number; vx: number; vy: number; r: number; }
    const nodes: Node[] = Array.from({ length: 42 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: 1 + Math.random() * 1.5,
    }));

    let raf: number;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const mx = mouseRef.current.x * canvas.width;
      const my = mouseRef.current.y * canvas.height;

      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.height) n.vy *= -1;

        const dist = Math.hypot(n.x - mx, n.y - my);
        if (dist < 120) {
          const force = (120 - dist) / 120;
          n.vx += ((n.x - mx) / dist) * force * 0.04;
          n.vy += ((n.y - my) / dist) * force * 0.04;
        }
        const speed = Math.hypot(n.vx, n.vy);
        if (speed > 0.8) { n.vx *= 0.8 / speed; n.vy *= 0.8 / speed; }
      });

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x;
          const dy = nodes[i].y - nodes[j].y;
          const d = Math.hypot(dx, dy);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            const alpha = (1 - d / 130) * 0.065;
            ctx.strokeStyle = `rgba(255,167,38,${alpha})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
        const node = nodes[i];
        const nd = Math.hypot(node.x - mx, node.y - my);
        const glow = nd < 150 ? (1 - nd / 150) * 0.7 : 0;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.r + glow * 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,167,38,${0.08 + glow * 0.35})`;
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}

/* ── Comet / shooting-star streaks ── */
function CometCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);

    interface Comet {
      x: number; y: number;
      vx: number; vy: number;
      length: number;
      opacity: number;
      life: number;
      maxLife: number;
    }
    const comets: Comet[] = [];

    const spawnComet = () => {
      const angle = (Math.random() * 30 + 15) * (Math.PI / 180);
      const speed = 4 + Math.random() * 5;
      comets.push({
        x: Math.random() * canvas.width * 0.6,
        y: Math.random() * canvas.height * 0.4,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 60 + Math.random() * 100,
        opacity: 0,
        life: 0,
        maxLife: 60 + Math.random() * 40,
      });
    };

    let frame = 0;
    let raf: number;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      frame++;
      if (frame % 180 === 0 && comets.length < 3) spawnComet();
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = comets.length - 1; i >= 0; i--) {
        const c = comets[i];
        c.life++;
        c.x += c.vx;
        c.y += c.vy;
        const t = c.life / c.maxLife;
        c.opacity = t < 0.2 ? t / 0.2 : t > 0.7 ? (1 - t) / 0.3 : 1;

        const tailX = c.x - c.vx * (c.length / (Math.hypot(c.vx, c.vy)));
        const tailY = c.y - c.vy * (c.length / (Math.hypot(c.vx, c.vy)));

        const grad = ctx.createLinearGradient(tailX, tailY, c.x, c.y);
        grad.addColorStop(0, `rgba(255,167,38,0)`);
        grad.addColorStop(0.7, `rgba(255,200,80,${c.opacity * 0.3})`);
        grad.addColorStop(1, `rgba(255,255,200,${c.opacity * 0.9})`);

        ctx.beginPath();
        ctx.moveTo(tailX, tailY);
        ctx.lineTo(c.x, c.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Bright head dot
        const headGrad = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 4);
        headGrad.addColorStop(0, `rgba(255,255,220,${c.opacity})`);
        headGrad.addColorStop(1, `rgba(255,167,38,0)`);
        ctx.beginPath();
        ctx.arc(c.x, c.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = headGrad;
        ctx.fill();

        if (c.life >= c.maxLife || c.x > canvas.width || c.y > canvas.height) {
          comets.splice(i, 1);
        }
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />;
}

/* ── Steam particles ── */
function SteamCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);
    interface P { x: number; y: number; vy: number; vx: number; radius: number; opacity: number; life: number; maxLife: number; }
    const particles: P[] = [];
    const spawn = () => {
      if (particles.length > 60) return;
      const maxLife = 100 + Math.random() * 80;
      particles.push({ x: Math.random() * canvas.width, y: canvas.height + 10, vy: -(0.3 + Math.random() * 0.5), vx: (Math.random() - 0.5) * 0.22, radius: 1.5 + Math.random() * 3, opacity: 0, life: 0, maxLife });
    };
    let frame = 0; let raf: number;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (++frame % 3 === 0) spawn();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++; p.y += p.vy; p.x += p.vx; p.radius += 0.01;
        const t = p.life / p.maxLife;
        p.opacity = t < 0.3 ? (t / 0.3) * 0.09 : (1 - t) * 0.09;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${p.opacity})`; ctx.fill();
        if (p.life >= p.maxLife) particles.splice(i, 1);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none opacity-60" />;
}

/* ── Floating data metrics around cube ── */
function FloatingMetric({ label, value, x, y, delay }: { label: string; value: string; x: string; y: string; delay: number }) {
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ left: x, top: y }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3 + delay, repeat: Infinity, ease: "easeInOut" }}
        className="flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded"
        style={{ background: "rgba(255,167,38,0.05)", border: "1px solid rgba(255,167,38,0.12)", backdropFilter: "blur(6px)" }}
      >
        <span className="font-mono text-[10px] font-medium" style={{ color: "#FFA726" }}>{value}</span>
        <span className="font-mono text-[8px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.3)" }}>{label}</span>
      </motion.div>
    </motion.div>
  );
}

export function Hero() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 35, damping: 18 });
  const springY = useSpring(mouseY, { stiffness: 35, damping: 18 });
  const parallaxX = useTransform(springX, [-1, 1], [-28, 28]);
  const parallaxY = useTransform(springY, [-1, 1], [-18, 18]);
  const parallaxX2 = useTransform(springX, [-1, 1], [-14, 14]);
  const parallaxY2 = useTransform(springY, [-1, 1], [-9, 9]);
  const [timeCopy] = useState(() => getTimeCopy());
  const [rawMouse, setRawMouse] = useState({ x: 0.5, y: 0.5 });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setRawMouse({ x: nx, y: ny });
    mouseX.set(nx * 2 - 1);
    mouseY.set(ny * 2 - 1);
  }, [mouseX, mouseY]);

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen flex items-center px-6 md:px-14 pt-36 pb-20 max-w-[1600px] mx-auto w-full overflow-hidden"
    >
      {/* Particle grid */}
      <div className="absolute inset-0 pointer-events-none">
        <NeuralGrid mouseX={rawMouse.x} mouseY={rawMouse.y} />
      </div>

      {/* Steam */}
      <div className="absolute inset-0 pointer-events-none"><SteamCanvas /></div>

      {/* Background grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.018] pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="flex flex-col lg:flex-row items-center justify-between w-full gap-20 lg:gap-12 relative z-10">

        {/* Left */}
        <motion.div
          initial={{ opacity: 0, x: -60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          style={{ x: parallaxX2, y: parallaxY2 }}
          className="flex-1 w-full lg:max-w-[580px]"
        >
          <motion.div
            className="flex items-center gap-2 mb-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <motion.span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: "#FFA726", flexShrink: 0 }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="font-mono text-xs tracking-widest uppercase" style={{ color: "rgba(255,167,38,0.55)" }}>
              {'>'} ROASTING NOW // BATCH 042 — SINGLE-ORIGIN SERIES
            </span>
          </motion.div>

          <motion.h1
            className="text-[3.2rem] sm:text-[4.4rem] md:text-[5.6rem] lg:text-[6.4rem] leading-[1.04] font-medium tracking-[-0.03em] mb-7 text-white"
            whileHover={{ letterSpacing: "-0.025em" }}
            transition={{ duration: 0.25 }}
          >
            <GlitchText text="Precision" /><br />
            <GlitchText text="Roasted." style={{ color: "#FFA726" }} />
          </motion.h1>

          {/* Time-based copy */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.95, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="mb-4 flex flex-col gap-1.5 p-4 rounded-xl"
            style={{ background: "rgba(255,167,38,0.04)", border: "1px solid rgba(255,167,38,0.1)" }}
          >
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,167,38,0.65)" }}>
                BARISTA ONLINE
              </span>
              <motion.span
                animate={{ opacity: [1, 0, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="font-mono text-[10px]"
                style={{ color: "#FFA726" }}
              >
                ▋
              </motion.span>
            </div>
            <p className="font-medium text-white/80 leading-snug">{timeCopy.headline}</p>
          </motion.div>

          <p className="leading-[1.75] mb-12 max-w-[360px]" style={{ color: "rgba(255,255,255,0.48)" }}>
            Single-origin. Precision-roasted. Cube-sealed.
          </p>

          <div className="flex flex-wrap gap-4">
            <motion.a
              href="#roasts"
              whileHover={{ scale: 1.03, boxShadow: "0 0 60px rgba(255,255,255,0.15)" }}
              whileTap={{ scale: 0.97 }}
              className="inline-block px-8 py-4 bg-white text-black font-semibold text-sm rounded transition-all duration-300"
            >
              Shop Roasts
            </motion.a>
            <motion.a
              href="#finder"
              whileHover={{ scale: 1.02, background: "rgba(255,255,255,0.05)" }}
              whileTap={{ scale: 0.97 }}
              className="inline-block px-8 py-4 border text-white/65 font-medium text-sm rounded transition-all duration-300"
              style={{ borderColor: "rgba(255,167,38,0.28)" }}
            >
              Find My Coffee
            </motion.a>
          </div>

          {/* Stats bar */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.15 }}
            className="mt-14 flex flex-wrap gap-6 sm:gap-8 border-t pt-6"
            style={{ borderColor: "rgba(255,255,255,0.06)" }}
          >
            {[
              { value: "±0.2°C", label: "Roast Precision", color: "#FFA726" },
              { value: "042", label: "Current Batch", color: "rgba(255,255,255,0.85)" },
              { value: "4", label: "Origins", color: "rgba(255,255,255,0.85)" },
              { value: "100%", label: "Traceable", color: "#FFB74D" },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                className="flex flex-col gap-1 cursor-default"
                whileHover={{ y: -3, scale: 1.06 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                <span className="font-mono text-xl font-medium" style={{ color: stat.color }}>{stat.value}</span>
                <span className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.25)" }}>{stat.label}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Right — 3D cube with floating metrics */}
        <motion.div
          initial={{ opacity: 0, scale: 0.88 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.4, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          style={{ x: parallaxX, y: parallaxY }}
          className="flex-1 w-full flex flex-col items-center justify-center h-[560px] lg:h-[720px] relative group"
        >
          {/* Ambient radial glow */}
          <div
            className="absolute inset-0 rounded-3xl transition-opacity duration-1000"
            style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(255,167,38,0.07) 0%, transparent 62%)" }}
          />

          {/* Gold corner brackets */}
          {[
            "top-4 left-4 border-t-2 border-l-2",
            "top-4 right-4 border-t-2 border-r-2",
            "bottom-4 left-4 border-b-2 border-l-2",
            "bottom-4 right-4 border-b-2 border-r-2",
          ].map((cls, i) => (
            <motion.div
              key={i}
              className={`absolute w-7 h-7 ${cls}`}
              style={{ borderColor: "rgba(255,167,38,0.2)" }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
            />
          ))}

          {/* Floating data metrics */}
          <FloatingMetric label="Roast Temp" value="196°C" x="4%" y="22%" delay={1.2} />
          <FloatingMetric label="Batch No." value="042" x="76%" y="15%" delay={1.4} />
          <FloatingMetric label="Cup Score" value="97.4" x="78%" y="68%" delay={1.6} />
          <FloatingMetric label="Altitude" value="1,900m" x="2%" y="70%" delay={1.8} />

          {/* Main cube */}
          <div className="relative z-10">
            <Cube3D size={200} label="6×6×6" sublabel="BATCH 042" accentColor="rgba(255,167,38,0.18)" />
          </div>

          <motion.div
            className="relative z-10 mt-1 text-center"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <span className="font-mono text-[10px] tracking-[0.22em] uppercase" style={{ color: "rgba(255,167,38,0.32)" }}>
              Move mouse to interact
            </span>
          </motion.div>

          {/* Scan line */}
          <motion.div
            className="absolute left-8 right-8 h-px pointer-events-none"
            style={{ background: "linear-gradient(90deg, transparent, rgba(255,167,38,0.2), transparent)" }}
            animate={{ top: ["8%", "92%", "8%"] }}
            transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
          />

          {/* Holographic grid dots */}
          <div className="absolute inset-6 pointer-events-none opacity-[0.025]"
            style={{
              backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
              backgroundSize: "30px 30px",
            }}
          />
        </motion.div>
      </div>

      {/* Scroll hint */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        style={{ opacity: 0.22 }}
        animate={{ y: [0, 7, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      >
        <span className="font-mono text-[10px] tracking-widest text-white uppercase">Scroll</span>
        <div className="w-px h-8" style={{ background: "rgba(255,167,38,0.5)" }} />
      </motion.div>
    </section>
  );
}
