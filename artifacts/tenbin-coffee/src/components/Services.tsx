import { useRef, useState, useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform, useInView } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const services = [
  {
    tag: "MOD_01",
    title: "Precision Roast Profiling",
    desc: "Our roasters analyze real-time atmospheric data — elevation, humidity, ambient temperature — and carefully adjust roasting curves for each single-origin batch. Lorem ipsum dolor sit amet, consectetur adipiscing elit ut aliquam.",
    stat: "±0.2°C precision",
    statTip: "Roast temperature controlled to within ±0.2°C using PID feedback loops and manual curve adjustment per atmospheric reading.",
    accent: "#FFA726",
    icon: "◈",
    metric: 99.8,
    metricSuffix: "%",
    metricLabel: "Batch Accuracy",
  },
  {
    tag: "MOD_02",
    title: "X-Ray Bean Inspection",
    desc: "Every bean is visually inspected using near-infrared imaging. Defects, density anomalies, and moisture irregularities are flagged before roasting begins. Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    stat: "100% traceable",
    statTip: "Each lot is tagged with farm GPS coordinates, processing method, and harvest date — visible on your order page.",
    accent: "#FFB74D",
    icon: "◉",
    metric: 10000,
    metricSuffix: "+",
    metricLabel: "Beans / Batch",
  },
  {
    tag: "MOD_03",
    title: "Secure Commerce",
    desc: "Built on a headless architecture with PCI-compliant tokenized payments. Your card data never touches our servers. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Global CDN ensures sub-100ms delivery worldwide.",
    stat: "<100ms load",
    statTip: "Average TTFB from Cloudflare CDN edge — measured across 50+ global nodes in continuous monitoring.",
    accent: "#C77800",
    icon: "◇",
    metric: 256,
    metricSuffix: "-bit",
    metricLabel: "TLS Encryption",
  },
];

function useCountUp(target: number, duration = 1600, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const tick = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(target * ease));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration, start]);
  return count;
}

function AnimatedMetric({ metric, suffix, label, accent, inView }: { metric: number; suffix: string; label: string; accent: string; inView: boolean }) {
  const isFloat = !Number.isInteger(metric);
  const count = useCountUp(isFloat ? Math.round(metric * 10) : metric, 1400, inView);
  const display = isFloat ? (count / 10).toFixed(1) : count.toLocaleString();

  return (
    <div className="flex flex-col">
      <span className="font-mono text-lg font-medium" style={{ color: accent }}>
        {display}{suffix}
      </span>
      <span className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.28)" }}>{label}</span>
    </div>
  );
}

function TiltCard({ children, className, accent }: { children: React.ReactNode; className?: string; accent: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 75, damping: 18 });
  const sy = useSpring(my, { stiffness: 75, damping: 18 });
  const rotateX = useTransform(sy, [-1, 1], [8, -8]);
  const rotateY = useTransform(sx, [-1, 1], [-8, 8]);
  const glowX = useTransform(sx, [-1, 1], ["0%", "100%"]);
  const glowY = useTransform(sy, [-1, 1], ["0%", "100%"]);
  const [hovered, setHovered] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
    my.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };
  const handleLeave = () => { mx.set(0); my.set(0); setHovered(false); };
  const handleEnter = () => setHovered(true);

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onMouseEnter={handleEnter}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: "1000px" }}
      className={className}
    >
      {/* Dynamic spotlight follow */}
      <motion.div
        className="absolute inset-0 rounded-xl pointer-events-none"
        style={{
          background: `radial-gradient(circle at ${glowX} ${glowY}, ${accent}0D 0%, transparent 55%)`,
          opacity: hovered ? 1 : 0,
          transition: "opacity 0.3s",
        }}
      />
      {children}
    </motion.div>
  );
}

/* Animated mini scan bar per card */
function CardScanLine({ accent }: { accent: string }) {
  return (
    <motion.div
      className="absolute left-0 right-0 h-px pointer-events-none"
      style={{ background: `linear-gradient(90deg, transparent, ${accent}30, transparent)` }}
      animate={{ top: ["0%", "100%"] }}
      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
    />
  );
}

export function Services() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-100px" });

  return (
    <section id="services" ref={sectionRef} className="py-32 px-6 md:px-14 max-w-[1600px] mx-auto w-full relative z-10">
      <div className="mb-20">
        <span className="mono-label text-white/40">01 // HOW IT WORKS</span>
        <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-white mt-1">
          Smarter roasting.<br />Better every cup.
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {services.map((service, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.75, delay: idx * 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="group"
          >
            <TiltCard className="relative h-full" accent={service.accent}>
              <Card
                className="h-full min-h-[380px] flex flex-col overflow-hidden transition-all duration-500 relative"
                style={{ background: "rgba(255,255,255,0.018)", border: "1px solid rgba(255,255,255,0.07)" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.034)";
                  (e.currentTarget as HTMLDivElement).style.borderColor = `${service.accent}30`;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.background = "rgba(255,255,255,0.018)";
                  (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(255,255,255,0.07)";
                }}
              >
                {/* Scan line */}
                <CardScanLine accent={service.accent} />

                {/* Top accent line — expands on hover */}
                <div className="h-px w-0 group-hover:w-full transition-all duration-700 rounded-full"
                  style={{ background: `linear-gradient(90deg, transparent, ${service.accent}, transparent)` }} />

                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between mb-5">
                    <span className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.22)" }}>{service.tag}</span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <motion.span
                          whileHover={{ scale: 1.05 }}
                          className="font-mono text-[10px] px-3 py-1 rounded-full border cursor-default"
                          style={{ color: service.accent, borderColor: `${service.accent}28`, background: `${service.accent}0D` }}
                        >
                          {service.stat}
                        </motion.span>
                      </TooltipTrigger>
                      <TooltipContent className="max-w-[220px] text-center font-mono text-[11px] leading-relaxed" style={{ background: "#111", border: "1px solid rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.75)" }}>
                        {service.statTip}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="flex items-center gap-3">
                    <motion.span
                      className="text-2xl"
                      style={{ color: service.accent }}
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ duration: 4, repeat: Infinity, delay: idx * 0.8 }}
                    >
                      {service.icon}
                    </motion.span>
                    <CardTitle className="text-xl font-medium text-white tracking-tight">{service.title}</CardTitle>
                  </div>
                </CardHeader>

                <CardContent className="flex-1">
                  <p className="leading-relaxed text-[0.9rem]" style={{ color: "rgba(255,255,255,0.42)" }}>{service.desc}</p>
                </CardContent>

                <CardFooter className="flex items-center justify-between border-t pt-4" style={{ borderColor: "rgba(255,255,255,0.05)" }}>
                  <AnimatedMetric
                    metric={service.metric}
                    suffix={service.metricSuffix}
                    label={service.metricLabel}
                    accent={service.accent}
                    inView={inView}
                  />
                  <motion.span
                    className="font-mono text-[10px] tracking-widest uppercase cursor-default"
                    style={{ color: "rgba(255,255,255,0.14)" }}
                    whileHover={{ color: "rgba(255,255,255,0.5)", x: 3 }}
                  >
                    Learn more →
                  </motion.span>
                </CardFooter>
              </Card>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
