import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GlitchText } from "@/components/GlitchText";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import { useCartStore } from "@/store/cart";

const steps = [
  {
    question: "How do you brew?",
    options: ["Espresso", "Pour Over", "French Press", "AeroPress", "Cold Brew"],
  },
  {
    question: "What flavour profile calls to you?",
    options: ["Bright & Floral", "Sweet & Chocolatey", "Bold & Earthy", "Nutty & Balanced"],
  },
  {
    question: "How strong do you like it?",
    options: ["Light & Delicate", "Medium-Bodied", "Full & Intense"],
  },
];

const recommendations: Record<string, { name: string; roast: string; origin: string; sku: string; price: string; match: number }> = {
  Espresso:       { name: "Guatemala Acatenango", roast: "Espresso Roast", origin: "Chimaltenango, Guatemala",   sku: "TC-1044", price: "$29", match: 97 },
  "Pour Over":    { name: "Ethiopia Yirgacheffe", roast: "Light Roast",    origin: "Gedeo Zone, Ethiopia",        sku: "TC-1041", price: "$28", match: 94 },
  "French Press": { name: "Sumatra Mandheling",  roast: "Dark Roast",     origin: "North Sumatra, Indonesia",    sku: "TC-1043", price: "$26", match: 91 },
  AeroPress:      { name: "Colombia Supremo",     roast: "Medium Roast",   origin: "Huila Department, Colombia",  sku: "TC-1042", price: "$26", match: 96 },
  "Cold Brew":    { name: "Sumatra Mandheling",  roast: "Dark Roast",     origin: "North Sumatra, Indonesia",    sku: "TC-1043", price: "$26", match: 88 },
};

const flavorColors: Record<string, string> = {
  "Bright & Floral":     "rgba(255,220,120,0.1)",
  "Sweet & Chocolatey":  "rgba(180,110,60,0.1)",
  "Bold & Earthy":       "rgba(120,80,40,0.12)",
  "Nutty & Balanced":    "rgba(200,140,60,0.1)",
  default:               "rgba(255,167,38,0.05)",
};

/* ── Roast Profile Graph ── */
interface NNode { x: number; y: number; label: string; active: boolean; layer: number; idx: number; }
interface NEdge { from: number; to: number; active: boolean; }

function RoastProfileGraph({ stepIdx, selected, done }: { stepIdx: number; selected: string; done: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);
  const pulseRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;

    const layers = [
      ["BREW", "FLAVOUR", "STRENGTH"],
      ["LIGHT", "MEDIUM", "DARK"],
      ["RESULT"],
    ];

    const nodes: NNode[] = [];
    const nodeMap: number[][] = [];

    layers.forEach((layer, li) => {
      const col: number[] = [];
      layer.forEach((label, ni) => {
        const x = (W / (layers.length + 1)) * (li + 1);
        const spacing = H / (layer.length + 1);
        const y = spacing * (ni + 1);
        const isActive = li < stepIdx || done;
        nodes.push({ x, y, label, active: isActive || (li === stepIdx && ni === 0), layer: li, idx: ni });
        col.push(nodes.length - 1);
      });
      nodeMap.push(col);
    });

    const edges: NEdge[] = [];
    for (let l = 0; l < nodeMap.length - 1; l++) {
      nodeMap[l].forEach((fromIdx) => {
        nodeMap[l + 1].forEach((toIdx) => {
          edges.push({ from: fromIdx, to: toIdx, active: nodes[fromIdx].active });
        });
      });
    }

    const tick = () => {
      animRef.current = requestAnimationFrame(tick);
      pulseRef.current += 0.04;
      ctx.clearRect(0, 0, W, H);

      edges.forEach((edge) => {
        const from = nodes[edge.from];
        const to = nodes[edge.to];
        const alpha = edge.active ? 0.25 + Math.sin(pulseRef.current + edge.from) * 0.1 : 0.05;
        const grad = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
        grad.addColorStop(0, `rgba(255,167,38,${alpha})`);
        grad.addColorStop(1, `rgba(255,167,38,${alpha * 0.4})`);
        ctx.beginPath();
        ctx.moveTo(from.x, from.y);
        ctx.lineTo(to.x, to.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = edge.active ? 1.2 : 0.5;
        ctx.stroke();

        if (edge.active) {
          const t = ((pulseRef.current * 0.4 + edge.from * 0.7) % 1 + 1) % 1;
          const px = from.x + (to.x - from.x) * t;
          const py = from.y + (to.y - from.y) * t;
          ctx.beginPath();
          ctx.arc(px, py, 2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,200,80,${0.7 + Math.sin(pulseRef.current * 2) * 0.3})`;
          ctx.shadowColor = "rgba(255,167,38,0.9)";
          ctx.shadowBlur = 8;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      });

      nodes.forEach((node) => {
        const isHighlighted = done ? node.layer === 2 : node.layer === stepIdx;
        const pulse = Math.sin(pulseRef.current * 1.5 + node.idx) * 0.5 + 0.5;
        const radius = isHighlighted ? 7 + pulse * 3 : node.active ? 5.5 : 3.5;
        const alpha = node.active ? 0.75 + pulse * 0.25 : 0.2;

        if (node.active) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius + 6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255,167,38,${0.06 * pulse})`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
        ctx.fillStyle = node.active ? `rgba(255,167,38,${alpha})` : "rgba(255,255,255,0.12)";
        ctx.shadowColor = node.active ? "rgba(255,167,38,0.5)" : "transparent";
        ctx.shadowBlur = node.active ? 12 : 0;
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.font = "bold 9px monospace";
        ctx.fillStyle = node.active ? "rgba(255,220,120,0.8)" : "rgba(255,255,255,0.2)";
        ctx.textAlign = "center";
        ctx.fillText(node.label, node.x, node.y + radius + 12);
      });
    };

    animRef.current = requestAnimationFrame(tick);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [stepIdx, selected, done]);

  return (
    <canvas
      ref={canvasRef}
      width={360}
      height={260}
      className="w-full h-full"
      style={{ maxWidth: "100%", maxHeight: "100%" }}
    />
  );
}

function MatchMeter({ value }: { value: number }) {
  return (
    <div className="flex flex-col gap-2 mt-4">
      <div className="flex justify-between items-center">
        <span className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.28)" }}>Match Score</span>
        <motion.span key={value} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="font-mono text-sm" style={{ color: "#FFA726" }}>
          {value}%
        </motion.span>
      </div>
      <div className="h-px w-full rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.07)" }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: "linear-gradient(90deg, #C77800, #FFA726, #FFB74D)" }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

export function AIFinder() {
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [done, setDone] = useState(false);
  const [confidence, setConfidence] = useState(38);
  const [bgColor, setBgColor] = useState(flavorColors.default);

  const currentStep = steps[stepIdx];
  const result = recommendations[answers[0]] ?? { name: "Colombia Supremo", roast: "Medium Roast", origin: "Huila Department, Colombia", sku: "TC-1042", price: "$26", match: 90 };

  const handleNext = () => {
    if (!selected) return;
    const next = [...answers, selected];
    setAnswers(next);
    setConfidence(Math.min(38 + next.length * 20, 97));
    if (flavorColors[selected]) setBgColor(flavorColors[selected]);
    setSelected("");
    if (stepIdx < steps.length - 1) setStepIdx(stepIdx + 1);
    else setDone(true);
  };

  const handleReset = () => { setStepIdx(0); setAnswers([]); setSelected(""); setDone(false); setConfidence(38); setBgColor(flavorColors.default); };

  const { addItem, openCart } = useCartStore();

  const handleAddToCart = () => {
    const priceMap: Record<string, number> = { "TC-1041": 28, "TC-1042": 26, "TC-1043": 26, "TC-1044": 29 };
    const accentMap: Record<string, string> = { "TC-1041": "#FFB74D", "TC-1042": "#FFA726", "TC-1043": "#8D6E63", "TC-1044": "#FF8F00" };
    addItem({ sku: result.sku, name: result.name, roast: result.roast, price: priceMap[result.sku] ?? 26, accent: accentMap[result.sku] ?? "#FFA726" });
    toast({ title: `☕ ${result.name}`, description: `${result.roast} · ${result.price} — Added to your cart` });
    setTimeout(openCart, 400);
  };

  return (
    <section id="finder" className="py-32 px-6 md:px-14 max-w-[1600px] mx-auto w-full relative z-10">
      <motion.div
        className="grid grid-cols-1 lg:grid-cols-2 min-h-[580px] overflow-hidden rounded-3xl border"
        style={{ background: bgColor, borderColor: "rgba(255,255,255,0.07)", transition: "background 0.8s ease" }}
      >
        {/* Left: Quiz */}
        <div className="p-10 md:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
          <div>
            <span className="mono-label" style={{ color: "rgba(255,167,38,0.55)" }}>03 // COFFEE FINDER</span>
            <motion.h2
              className="text-3xl md:text-4xl font-medium tracking-tight text-white mt-1 mb-8"
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              <GlitchText text="Find Your Roast" />
            </motion.h2>
            {!done && <MatchMeter value={selected ? confidence + 8 : confidence} />}
          </div>

          <AnimatePresence mode="wait">
            {!done ? (
              <motion.div
                key={stepIdx}
                initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-6 mt-8"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] tracking-widest" style={{ color: "rgba(255,255,255,0.28)" }}>STEP {stepIdx + 1} / {steps.length}</span>
                  <div className="flex gap-1.5">
                    {steps.map((_, i) => (
                      <motion.div key={i} className="h-px w-7 rounded-full"
                        animate={{ backgroundColor: i <= stepIdx ? "#FFA726" : "rgba(255,255,255,0.12)", scaleX: i === stepIdx ? [1, 1.15, 1] : 1 }}
                        transition={{ duration: i === stepIdx ? 1.5 : 0.3, repeat: i === stepIdx ? Infinity : 0 }}
                      />
                    ))}
                  </div>
                </div>

                <label className="font-mono text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>{'>'} {currentStep.question}</label>

                <div className="flex flex-wrap gap-3">
                  {currentStep.options.map((opt) => (
                    <motion.button
                      key={opt}
                      onClick={() => setSelected(opt)}
                      whileTap={{ scale: 0.93 }}
                      whileHover={{ scale: 1.03 }}
                      className={cn("px-5 py-2.5 rounded-full border text-sm font-medium transition-all duration-300")}
                      style={selected === opt
                        ? { background: "#FFA726", color: "#000", borderColor: "#FFA726", boxShadow: "0 0 24px rgba(255,167,38,0.3)" }
                        : { borderColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.48)" }
                      }
                    >
                      {opt}
                    </motion.button>
                  ))}
                </div>

                <motion.button
                  onClick={handleNext}
                  disabled={!selected}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.97 }}
                  className="group self-start mt-2 flex items-center gap-3 font-mono text-sm border-b pb-0.5 transition-all disabled:opacity-25 disabled:cursor-not-allowed tracking-wider"
                  style={{ color: "rgba(255,255,255,0.7)", borderColor: "rgba(255,255,255,0.22)" }}
                >
                  {stepIdx < steps.length - 1 ? "Next" : "Get My Match"}
                  <span className="transform group-hover:translate-x-1 transition-transform">→</span>
                </motion.button>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-4 mt-8"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.32)" }}>Our Pick</span>
                  <motion.span
                    initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className="font-mono text-[10px] px-2.5 py-0.5 rounded"
                    style={{ color: "#FFA726", background: "rgba(255,167,38,0.08)", border: "1px solid rgba(255,167,38,0.22)" }}
                  >
                    {result.match}% match
                  </motion.span>
                </div>
                <motion.h3
                  className="text-2xl font-medium text-white"
                  whileHover={{ x: 3 }}
                  transition={{ duration: 0.18 }}
                >
                  <GlitchText text={result.name} triggerOnView={false} />
                </motion.h3>
                <p className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.38)" }}>{result.roast} · {result.origin}</p>
                <p className="font-mono text-[10px] tracking-widest" style={{ color: "rgba(255,255,255,0.2)" }}>{result.sku} · {result.price}</p>
                <MatchMeter value={result.match} />
                <div className="flex gap-3 mt-3 flex-wrap">
                  <motion.button
                    whileHover={{ scale: 1.03, boxShadow: "0 0 30px rgba(255,255,255,0.12)" }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleAddToCart}
                    data-cart="true"
                    className="px-6 py-2.5 text-sm font-semibold rounded transition-all bg-white text-black"
                  >
                    Add to Cart →
                  </motion.button>
                  <button
                    onClick={handleReset}
                    className="px-6 py-2.5 border text-sm rounded transition-all hover:text-white"
                    style={{ borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.5)" }}
                  >
                    Retake Quiz
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Roast Profile Visual */}
        <div className="relative flex flex-col items-center justify-center min-h-[400px] lg:min-h-full overflow-hidden gap-6 p-8" style={{ background: "rgba(0,0,0,0.2)" }}>
          {/* Rotating ambient ring */}
          <motion.div
            className="absolute rounded-full border pointer-events-none"
            style={{ width: 260, height: 260, borderColor: "rgba(255,167,38,0.07)" }}
            animate={{ rotate: 360 }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute rounded-full border pointer-events-none"
            style={{ width: 360, height: 360, borderColor: "rgba(255,255,255,0.03)", borderStyle: "dashed" }}
            animate={{ rotate: -360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          />

          {/* Roast profile graph */}
          <div className="relative z-10 w-full" style={{ maxWidth: 360, height: 260 }}>
            <RoastProfileGraph stepIdx={done ? 3 : stepIdx} selected={selected || answers[answers.length - 1] || ""} done={done} />
          </div>

          {/* Active answer pill */}
          <AnimatePresence mode="wait">
            {(selected || answers.length > 0) && (
              <motion.div
                key={selected || answers[answers.length - 1]}
                initial={{ opacity: 0, y: 10, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35 }}
                className="relative z-10 px-5 py-2.5 rounded-xl border font-mono text-sm text-center"
                style={{ borderColor: "rgba(255,167,38,0.3)", color: "#FFA726", background: "rgba(255,167,38,0.06)" }}
              >
                {done ? `✓ ${result.name}` : (selected || answers[answers.length - 1])}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Step progress labels */}
          <div className="relative z-10 flex gap-2 flex-wrap justify-center">
            {["BREW", "FLAVOUR", "STRENGTH"].map((label, i) => (
              <motion.div
                key={label}
                className="px-3 py-1 rounded border font-mono text-[10px] tracking-widest uppercase"
                animate={{
                  borderColor: i < (done ? 3 : stepIdx) ? "rgba(255,167,38,0.55)" : i === stepIdx && !done ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.07)",
                  color: i < (done ? 3 : stepIdx) ? "#FFA726" : i === stepIdx && !done ? "rgba(255,255,255,0.65)" : "rgba(255,255,255,0.18)",
                }}
                transition={{ duration: 0.4 }}
              >
                {i < (done ? 3 : stepIdx) ? `✓ ${label}` : label}
              </motion.div>
            ))}
          </div>

          {/* Corner decorations */}
          <div className="absolute top-4 left-4 w-5 h-5 border-t border-l" style={{ borderColor: "rgba(255,255,255,0.08)" }} />
          <div className="absolute bottom-4 right-4 w-5 h-5 border-b border-r" style={{ borderColor: "rgba(255,255,255,0.08)" }} />

          {/* Scan line */}
          <motion.div
            className="absolute left-0 right-0 h-px pointer-events-none"
            style={{ background: "linear-gradient(90deg, transparent, rgba(255,167,38,0.15), transparent)" }}
            animate={{ top: ["5%", "95%", "5%"] }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
          />
        </div>
      </motion.div>
    </section>
  );
}
