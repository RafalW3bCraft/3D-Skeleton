import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useParams, useLocation } from "wouter";
import { Cube3D } from "@/components/Cube3D";

const STAGES = [
  {
    id: "roasting",
    label: "Batch Roasting",
    desc: "Your beans are being precision-roasted to your selected profile.",
    icon: "🔥",
    code: "BATCH_ROAST",
  },
  {
    id: "sealing",
    label: "Sealed & Packaged",
    desc: "Fresh off the roaster — vacuum-sealed to lock in peak flavour.",
    icon: "📦",
    code: "PKG_SEAL",
  },
  {
    id: "dispatch",
    label: "Dispatched",
    desc: "Your order has left our facility and is on its way to the carrier.",
    icon: "🚚",
    code: "DISPATCH_OK",
  },
  {
    id: "transit",
    label: "In Transit",
    desc: "Your package is moving through the shipping network toward you.",
    icon: "✈️",
    code: "TRANSIT",
  },
  {
    id: "delivered",
    label: "Delivered",
    desc: "Your TENBIN order has arrived. Enjoy every cup.",
    icon: "✓",
    code: "DELIVER_OK",
  },
];

function useSimulatedProgress(orderId: string) {
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!orderId) return;
    const hash = orderId.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
    const base = (hash % 3) + 1;
    setProgress(base);

    const advance = () => {
      setProgress((p) => {
        if (p >= STAGES.length) return p;
        return p + 1;
      });
      timerRef.current = setTimeout(advance, 8000);
    };
    timerRef.current = setTimeout(advance, 5000);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [orderId]);

  return progress;
}

export default function Tracking() {
  const params = useParams<{ orderId: string }>();
  const orderId = params?.orderId ?? "TC-DEMO";
  const [, navigate] = useLocation();
  const progress = useSimulatedProgress(orderId);
  const currentStage = STAGES[Math.min(progress - 1, STAGES.length - 1)];

  return (
    <div
      className="min-h-screen w-full relative"
      style={{ background: "#0A0908", color: "white" }}
    >
      {/* Ambient glow */}
      <div
        className="fixed top-[-25%] left-[-15%] w-[55vw] h-[55vw] rounded-full pointer-events-none"
        style={{ background: "rgba(255,167,38,0.02)", filter: "blur(150px)" }}
      />

      {/* Nav */}
      <div className="px-6 md:px-14 py-5 flex items-center justify-between border-b" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
        <a
          href="/"
          className="flex items-baseline gap-1.5 select-none group"
        >
          <span className="font-sans font-bold text-lg tracking-[0.16em] text-white group-hover:text-white/90 transition-colors">
            TENBIN
          </span>
          <span className="font-mono text-sm text-white/35 group-hover:text-white/60 transition-colors">_ai</span>
        </a>
        <button
          onClick={() => navigate("/")}
          className="font-mono text-xs text-white/40 hover:text-white transition-colors tracking-widest uppercase border-b pb-0.5"
          style={{ borderColor: "rgba(255,255,255,0.15)" }}
        >
          ← Back to Shop
        </button>
      </div>

      <div className="max-w-[900px] mx-auto px-6 md:px-14 py-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-16"
        >
          <span
            className="font-mono text-[10px] tracking-widest uppercase block mb-3"
            style={{ color: "rgba(255,167,38,0.5)" }}
          >
            {">"} ORDER TRACKING // TENBIN _ai
          </span>
          <h1 className="text-4xl md:text-5xl font-medium tracking-tight text-white mb-3">
            Your Order
          </h1>
          <div className="flex items-center gap-4">
            <span className="font-mono text-sm" style={{ color: "rgba(255,255,255,0.38)" }}>
              Order ID:
            </span>
            <span
              className="font-mono text-sm px-3 py-1 rounded"
              style={{ color: "#FFA726", background: "rgba(255,167,38,0.07)", border: "1px solid rgba(255,167,38,0.2)" }}
            >
              {orderId}
            </span>
          </div>
        </motion.div>

        {/* Main grid */}
        <div className="grid md:grid-cols-2 gap-12 items-start">
          {/* Left: 3D cube + status */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-6"
          >
            <div
              className="w-full aspect-square rounded-3xl flex items-center justify-center relative overflow-hidden"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              {/* Ambient glow based on stage */}
              <motion.div
                className="absolute inset-0"
                animate={{
                  background: currentStage?.id === "delivered"
                    ? "radial-gradient(ellipse at 50% 60%, rgba(255,167,38,0.12) 0%, transparent 65%)"
                    : "radial-gradient(ellipse at 50% 60%, rgba(255,167,38,0.05) 0%, transparent 65%)",
                }}
                transition={{ duration: 1.5 }}
              />

              {/* Scan line */}
              <motion.div
                className="absolute left-8 right-8 h-px"
                style={{ background: "linear-gradient(90deg, transparent, rgba(255,167,38,0.2), transparent)" }}
                animate={{ top: ["10%", "90%", "10%"] }}
                transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
              />

              <Cube3D
                size={130}
                label={orderId}
                sublabel={currentStage?.code ?? ""}
                accentColor="rgba(255,167,38,0.22)"
              />
            </div>

            {/* Current status card */}
            <motion.div
              key={currentStage?.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full rounded-2xl p-5"
              style={{ background: "rgba(255,167,38,0.04)", border: "1px solid rgba(255,167,38,0.15)" }}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xl">{currentStage?.icon}</span>
                <span className="text-white font-medium">{currentStage?.label}</span>
                <motion.span
                  className="ml-auto w-2 h-2 rounded-full"
                  style={{ background: currentStage?.id === "delivered" ? "#4CAF50" : "#FFA726" }}
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.4, repeat: currentStage?.id === "delivered" ? 0 : Infinity }}
                />
              </div>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.45)" }}>
                {currentStage?.desc}
              </p>
              <p
                className="font-mono text-[10px] tracking-widest uppercase mt-3"
                style={{ color: "rgba(255,255,255,0.2)" }}
              >
                Stage {Math.min(progress, STAGES.length)} of {STAGES.length}
              </p>
            </motion.div>
          </motion.div>

          {/* Right: Timeline */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-0 relative"
          >
            <span
              className="font-mono text-[10px] tracking-widest uppercase mb-8 block"
              style={{ color: "rgba(255,255,255,0.3)" }}
            >
              {">"} Journey Timeline
            </span>

            {STAGES.map((stage, i) => {
              const isComplete = i < progress;
              const isCurrent = i === progress - 1;
              const isFuture = i >= progress;

              return (
                <div key={stage.id} className="flex gap-5 relative">
                  {/* Vertical line */}
                  {i < STAGES.length - 1 && (
                    <div
                      className="absolute left-[18px] top-9 bottom-0 w-px"
                      style={{
                        background: isComplete
                          ? "linear-gradient(to bottom, rgba(255,167,38,0.5), rgba(255,167,38,0.1))"
                          : "rgba(255,255,255,0.06)",
                        height: "calc(100% - 8px)",
                      }}
                    />
                  )}

                  {/* Icon */}
                  <motion.div
                    className="flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-sm relative z-10 mt-0.5"
                    animate={{
                      boxShadow: isCurrent
                        ? ["0 0 0 rgba(255,167,38,0)", "0 0 20px rgba(255,167,38,0.3)", "0 0 0 rgba(255,167,38,0)"]
                        : "none",
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                    style={{
                      background: isComplete
                        ? "rgba(255,167,38,0.15)"
                        : isCurrent
                        ? "rgba(255,167,38,0.08)"
                        : "rgba(255,255,255,0.03)",
                      border: `1px solid ${isComplete ? "rgba(255,167,38,0.5)" : isCurrent ? "rgba(255,167,38,0.3)" : "rgba(255,255,255,0.07)"}`,
                    }}
                  >
                    <span style={{ opacity: isComplete ? 1 : isCurrent ? 0.8 : 0.25 }}>
                      {isComplete ? "✓" : stage.icon}
                    </span>
                  </motion.div>

                  {/* Content */}
                  <div className="pb-8 flex-1">
                    <p
                      className="font-medium text-sm leading-tight"
                      style={{
                        color: isComplete ? "white" : isCurrent ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.3)",
                      }}
                    >
                      {stage.label}
                    </p>
                    <p
                      className="text-xs mt-1 leading-relaxed"
                      style={{ color: isFuture ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.4)" }}
                    >
                      {stage.desc}
                    </p>
                    <p
                      className="font-mono text-[9px] tracking-widest uppercase mt-1.5"
                      style={{
                        color: isComplete
                          ? "rgba(255,167,38,0.5)"
                          : "rgba(255,255,255,0.15)",
                      }}
                    >
                      {stage.code}
                      {isCurrent && (
                        <motion.span
                          animate={{ opacity: [1, 0, 1] }}
                          transition={{ duration: 0.8, repeat: Infinity }}
                          className="ml-1"
                        >
                          ▋
                        </motion.span>
                      )}
                    </p>
                  </div>
                </div>
              );
            })}

            {/* Progress bar */}
            <div
              className="mt-2 rounded-full overflow-hidden"
              style={{ height: 2, background: "rgba(255,255,255,0.06)" }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ background: "linear-gradient(90deg, #C77800, #FFA726, #FFB74D)" }}
                animate={{ width: `${(progress / STAGES.length) * 100}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
            <div className="flex justify-between mt-2">
              <span
                className="font-mono text-[10px] tracking-widest uppercase"
                style={{ color: "rgba(255,255,255,0.2)" }}
              >
                Roastery
              </span>
              <span
                className="font-mono text-[10px] tracking-widest uppercase"
                style={{ color: "rgba(255,255,255,0.2)" }}
              >
                Your Door
              </span>
            </div>
          </motion.div>
        </div>

        {/* Bottom note */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-16 text-center"
        >
          <p
            className="font-mono text-[10px] tracking-widest uppercase"
            style={{ color: "rgba(255,255,255,0.15)" }}
          >
            Lorem ipsum dolor sit amet · consectetur adipiscing elit
          </p>
        </motion.div>
      </div>
    </div>
  );
}
