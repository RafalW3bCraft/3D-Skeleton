import { useRef, useState, useCallback, useEffect } from "react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { Cube3D } from "@/components/Cube3D";
import { toast } from "@/hooks/use-toast";
import { useCartStore } from "@/store/cart";
import { useIsTouch } from "@/hooks/use-pointer";
import { GlitchText } from "@/components/GlitchText";

const products = [
  {
    sku: "TC-1041",
    name: "Hana",
    origin: "Yirgacheffe, Ethiopia · 1,800–2,200m",
    roast: "Light Roast",
    notes: "Jasmine · Peach · Citrus",
    price: "$28",
    priceNum: 28,
    desc: "Bright fruit notes, jasmine finish.",
    color: "rgba(255,220,120,0.10)",
    accent: "#FFB74D",
    cubeAccent: "rgba(255,183,77,0.18)",
    process: "Washed",
    altitude: "1,800–2,200m",
    temp: "196°C",
    batchId: "BATCH-041",
    pairings: ["Pour Over", "Chemex", "AeroPress"],
  },
  {
    sku: "TC-1042",
    name: "Kiri",
    origin: "Huila, Colombia · 1,600–1,900m",
    roast: "Medium Roast",
    notes: "Red Apple · Caramel · Hazelnut",
    price: "$26",
    priceNum: 26,
    desc: "Red apple, caramel, buttery mid body.",
    color: "rgba(180,130,80,0.10)",
    accent: "#FFA726",
    cubeAccent: "rgba(255,167,38,0.18)",
    process: "Washed",
    altitude: "1,600–1,900m",
    temp: "204°C",
    batchId: "BATCH-042",
    pairings: ["Espresso", "Pour Over", "French Press"],
  },
  {
    sku: "TC-1043",
    name: "Yoru",
    origin: "Sumatra, Indonesia · 1,000–1,500m",
    roast: "Dark Roast",
    notes: "Cedar · Dark Chocolate · Tobacco",
    price: "$26",
    priceNum: 26,
    desc: "Cedar, dark chocolate, full body.",
    color: "rgba(80,50,30,0.14)",
    accent: "#8D6E63",
    cubeAccent: "rgba(141,110,99,0.2)",
    process: "Wet-Hulled",
    altitude: "1,000–1,500m",
    temp: "218°C",
    batchId: "BATCH-043",
    pairings: ["French Press", "Cold Brew", "Moka Pot"],
  },
  {
    sku: "TC-1044",
    name: "Kasai",
    origin: "Antigua, Guatemala · 1,700–2,000m",
    roast: "Espresso Roast",
    notes: "Dark Berry · Molasses · Intense Crema",
    price: "$29",
    priceNum: 29,
    desc: "Dark berry crema, intense finish.",
    color: "rgba(140,90,40,0.12)",
    accent: "#FF8F00",
    cubeAccent: "rgba(255,143,0,0.18)",
    process: "Natural",
    altitude: "1,700–2,000m",
    temp: "211°C",
    batchId: "BATCH-044",
    pairings: ["Espresso", "Latte", "Flat White"],
  },
];

type Product = typeof products[0];
interface ConfettiBean { id: number; dx: string; dy: string; dr: string; color: string; }

function ProductDetailModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const { addItem, openCart } = useCartStore();
  const isTouch = useIsTouch();
  const [confetti, setConfetti] = useState<ConfettiBean[]>([]);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    const beans: ConfettiBean[] = Array.from({ length: 14 }, (_, i) => ({
      id: Date.now() + i,
      dx: `${(Math.random() - 0.5) * 220}px`,
      dy: `${-(70 + Math.random() * 130)}px`,
      dr: `${(Math.random() - 0.5) * 900}deg`,
      color: ["#FFA726", "#FFB74D", "#FF8F00", "#ffffff"][Math.floor(Math.random() * 4)],
    }));
    setConfetti(beans);
    setAdded(true);
    setTimeout(() => setConfetti([]), 950);
    addItem({ sku: product.sku, name: product.name, roast: product.roast, price: product.priceNum, accent: product.accent });
    toast({ title: `☕ ${product.name}`, description: `${product.roast} · ${product.price} — Added to your cart` });
    setTimeout(() => { onClose(); setTimeout(openCart, 300); }, 550);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[250] bg-black/88 backdrop-blur-xl flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.85, y: 40 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.85, y: 40 }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-[920px] rounded-3xl overflow-hidden grid md:grid-cols-2"
          style={{ background: "rgba(10,9,8,0.99)", border: "1px solid rgba(255,255,255,0.08)" }}
        >
          <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${product.accent}60, transparent)` }} />

          <button
            onClick={onClose}
            className="absolute top-5 right-5 z-10 w-10 h-10 flex items-center justify-center text-white/40 hover:text-white active:text-white transition-colors rounded"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
            aria-label="Close product details"
          >
            ✕
          </button>

          {/* Left — 3D cube */}
          <div
            className="flex items-center justify-center relative overflow-hidden min-h-[340px] md:min-h-[500px]"
            style={{ background: `radial-gradient(ellipse at 50% 50%, ${product.color.replace("0.10", "0.22")} 0%, transparent 70%)` }}
          >
            <motion.div
              className="absolute left-0 right-0 h-px"
              style={{ background: `linear-gradient(90deg, transparent, ${product.accent}35, transparent)` }}
              animate={{ top: ["3%", "97%", "3%"] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
            />

            {["top-4 left-4 border-t border-l", "top-4 right-12 border-t border-r", "bottom-4 left-4 border-b border-l", "bottom-4 right-12 border-b border-r"].map((cls, i) => (
              <div key={i} className={`absolute w-5 h-5 ${cls}`} style={{ borderColor: `${product.accent}35` }} />
            ))}

            <div className="relative z-10">
              <Cube3D size={148} label={product.batchId} sublabel={product.roast} accentColor={product.cubeAccent} xrayOnHover />
            </div>

            <div
              className="absolute bottom-5 left-5 font-mono text-[10px] tracking-widest uppercase px-3 py-1.5 rounded"
              style={{ color: product.accent, background: `${product.accent}10`, border: `1px solid ${product.accent}22` }}
            >
              {product.batchId}
            </div>

            <AnimatePresence>
              {confetti.map((bean) => (
                <motion.div
                  key={bean.id}
                  className="absolute left-1/2 top-1/2 w-2.5 h-2.5 rounded-full pointer-events-none z-20"
                  style={{ background: bean.color }}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: bean.dx, y: bean.dy, rotate: bean.dr, scale: 0, opacity: 0 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
              ))}
            </AnimatePresence>
          </div>

          {/* Right — Details */}
          <div className="p-8 md:p-10 flex flex-col gap-5 overflow-y-auto max-h-[80vh]">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span
                  className="font-mono text-[10px] border px-2.5 py-1 rounded-full"
                  style={{ color: `${product.accent}CC`, borderColor: `${product.accent}28`, background: `${product.accent}08` }}
                >
                  {product.roast}
                </span>
                <span className="font-mono text-[10px] text-white/25 tracking-widest uppercase">{product.sku}</span>
              </div>
              <motion.h2
                className="text-2xl md:text-3xl font-medium text-white tracking-tight leading-tight"
                whileHover={{ x: 3 }}
                transition={{ duration: 0.18 }}
              >
                <GlitchText text={product.name} triggerOnView={false} />
              </motion.h2>
              <p className="font-mono text-[11px] text-white/35 tracking-wide mt-1">{product.notes}</p>
            </div>

            <p className="text-white/50 leading-relaxed">{product.desc}</p>

            <div
              className="grid grid-cols-2 gap-3 rounded-xl p-4"
              style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}
            >
              {[
                { label: "Origin", value: product.origin.split("·")[0].trim() },
                { label: "Altitude", value: product.altitude },
                { label: "Process", value: product.process },
                { label: "Peak Temp", value: product.temp },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col gap-0.5">
                  <span className="font-mono text-[9px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.22)" }}>{label}</span>
                  <span className="font-mono text-sm" style={{ color: "rgba(255,255,255,0.75)" }}>{value}</span>
                </div>
              ))}
            </div>

            <div>
              <span className="font-mono text-[10px] tracking-widest uppercase block mb-2" style={{ color: "rgba(255,255,255,0.25)" }}>
                Best brewed as
              </span>
              <div className="flex flex-wrap gap-2">
                {product.pairings.map((p) => (
                  <span
                    key={p}
                    className="font-mono text-[11px] px-3 py-1 rounded-full"
                    style={{ border: `1px solid ${product.accent}25`, color: `${product.accent}BB`, background: `${product.accent}08` }}
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between mt-auto pt-4 border-t" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
              <div>
                <span className="font-mono text-2xl text-white">{product.price}</span>
                <span className="font-mono text-[10px] ml-2 tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.25)" }}>/ 250g bag</span>
              </div>
              <motion.button
                data-cart="true"
                onClick={handleAdd}
                whileHover={{ scale: 1.04, boxShadow: "0 0 40px rgba(255,255,255,0.14)" }}
                whileTap={{ scale: 0.95 }}
                className="px-7 py-3 font-mono text-sm font-semibold bg-white text-black rounded transition-all duration-300"
                animate={added ? { background: "#FFA726", color: "#000" } : {}}
              >
                {added ? "Added! ✓" : "Add to Cart →"}
              </motion.button>
            </div>

            <p className="font-mono text-[9px] tracking-widest uppercase text-center" style={{ color: "rgba(255,255,255,0.12)" }}>
              {isTouch ? "Tap the cube to X-ray inspect the beans" : "Hover the cube for X-ray bean inspection"}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function ProductCard({ product, idx, onSelect }: { product: Product; idx: number; onSelect: (p: Product) => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const isTouch = useIsTouch();
  const [confetti, setConfetti] = useState<ConfettiBean[]>([]);
  const [isHovered, setIsHovered] = useState(false);
  const { addItem, openCart } = useCartStore();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 90, damping: 20 });
  const sy = useSpring(my, { stiffness: 90, damping: 20 });
  const rotateX = useTransform(sy, [-1, 1], [8, -8]);
  const rotateY = useTransform(sx, [-1, 1], [-8, 8]);
  const glowX = useTransform(sx, [-1, 1], ["0%", "100%"]);
  const glowY = useTransform(sy, [-1, 1], ["0%", "100%"]);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouch) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
    my.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };
  const handleLeave = () => { mx.set(0); my.set(0); setIsHovered(false); };
  const handleEnter = () => { if (!isTouch) setIsHovered(true); };

  const handleTouchStart = () => setIsHovered(true);
  const handleTouchEnd = () => setTimeout(() => setIsHovered(false), 300);

  const handleAddToCart = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    const beans: ConfettiBean[] = Array.from({ length: 10 }, (_, i) => ({
      id: Date.now() + i,
      dx: `${(Math.random() - 0.5) * 140}px`,
      dy: `${-(45 + Math.random() * 90)}px`,
      dr: `${(Math.random() - 0.5) * 540}deg`,
      color: ["#FFA726", "#FFB74D", "#FF8F00", "#ffffff"][Math.floor(Math.random() * 4)],
    }));
    setConfetti(beans);
    setTimeout(() => setConfetti([]), 950);
    addItem({ sku: product.sku, name: product.name, roast: product.roast, price: product.priceNum, accent: product.accent });
    toast({ title: `☕ ${product.name}`, description: `${product.roast} · ${product.price} — Added to your cart` });
    setTimeout(openCart, 420);
  }, [product, addItem, openCart]);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, x: 70 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.75, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onMouseEnter={handleEnter}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={isTouch ? {} : { rotateX, rotateY, transformStyle: "preserve-3d", perspective: "1200px" }}
      className="min-w-[88vw] md:min-w-[420px] flex flex-col gap-5 snap-center group"
      onClick={() => onSelect(product)}
      role="button"
      tabIndex={0}
      aria-label={`View details for ${product.name} — ${product.roast}`}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(product); } }}
    >
      {/* 3D Cube box */}
      <div
        className="w-full aspect-square rounded-2xl relative overflow-hidden flex items-center justify-center"
        style={{
          background: `radial-gradient(ellipse at 50% 50%, ${product.color} 0%, rgba(0,0,0,0) 70%)`,
          border: `1px solid ${product.accent}22`,
          boxShadow: isHovered ? `0 0 40px ${product.accent}18, inset 0 0 60px ${product.accent}06` : "none",
          transition: "box-shadow 0.4s ease",
        }}
      >
        <motion.div
          className="absolute inset-0 pointer-events-none rounded-2xl"
          style={{
            background: `radial-gradient(circle at ${glowX} ${glowY}, ${product.accent}14 0%, transparent 60%)`,
            opacity: isHovered ? 1 : 0,
            transition: "opacity 0.3s",
          }}
        />

        <AnimatePresence>
          {isHovered && (
            <motion.div
              className="absolute inset-0 rounded-2xl pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ background: "none", boxShadow: `inset 0 0 0 1px ${product.accent}35` }}
            />
          )}
        </AnimatePresence>

        <div className="relative z-10">
          <Cube3D size={115} label={product.sku} sublabel={product.roast} accentColor={product.cubeAccent} autoRotate />
        </div>

        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent rounded-2xl"
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.4 }}
        />

        <motion.div
          className="absolute inset-0 flex items-center justify-center rounded-2xl"
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.35 }}
          style={{ background: "rgba(0,0,0,0.18)" }}
        >
          <span
            className="font-mono text-[11px] tracking-widest uppercase px-4 py-2 rounded border"
            style={{ color: "rgba(255,255,255,0.75)", borderColor: "rgba(255,255,255,0.15)", background: "rgba(0,0,0,0.55)", backdropFilter: "blur(10px)" }}
          >
            {isTouch ? "Tap to Expand ↗" : "View Details ↗"}
          </span>
        </motion.div>

        <div className="absolute bottom-5 left-5 font-mono text-[10px] tracking-widest uppercase" style={{ color: `${product.accent}65` }}>
          {product.sku}
        </div>

        <div
          className="absolute top-5 right-5 font-mono text-sm backdrop-blur-sm px-3 py-1 rounded border"
          style={{ color: product.accent, background: "rgba(0,0,0,0.55)", borderColor: `${product.accent}30` }}
        >
          {product.price}
        </div>

        <AnimatePresence>
          {confetti.map((bean) => (
            <motion.div
              key={bean.id}
              className="absolute left-1/2 top-1/2 w-2 h-2 rounded-full pointer-events-none"
              style={{ background: bean.color }}
              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
              animate={{ x: bean.dx, y: bean.dy, rotate: bean.dr, scale: 0, opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          ))}
        </AnimatePresence>

        <motion.div
          className="absolute left-0 right-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${product.accent}${isHovered ? "50" : "22"}, transparent)`,
            transition: "background 0.3s",
          }}
          animate={{ top: ["0%", "100%"] }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
        />
      </div>

      {/* Product Info */}
      <div className="flex flex-col gap-2 pt-1">
        <div className="flex items-start justify-between gap-4">
          <motion.h3
            className="text-xl font-medium text-white tracking-tight leading-tight"
            whileHover={{ x: 2 }}
            transition={{ duration: 0.18 }}
          >
            <GlitchText text={product.name} triggerOnView={false} />
          </motion.h3>
          <span
            className="font-mono text-[10px] border px-2.5 py-1 rounded-full whitespace-nowrap"
            style={{ color: `${product.accent}CC`, borderColor: `${product.accent}25`, background: `${product.accent}08` }}
          >
            {product.roast}
          </span>
        </div>

        <p className="font-mono text-[11px] text-white/35 tracking-wide">{product.notes}</p>
        <p className="text-white/40 leading-relaxed mt-1 line-clamp-2">{product.desc}</p>
        <p className="font-mono text-[10px] text-white/20 tracking-widest uppercase mt-1">{product.origin}</p>

        <div className="flex items-center gap-4 mt-3">
          <motion.button
            onClick={handleAddToCart}
            whileTap={{ scale: 0.93 }}
            whileHover={{ x: 3 }}
            data-cart="true"
            className="font-mono text-xs border-b pb-0.5 transition-all duration-300 tracking-widest uppercase py-2"
            style={{ color: product.accent, borderColor: `${product.accent}45` }}
            aria-label={`Add ${product.name} to cart`}
          >
            Add to Cart →
          </motion.button>
          <button
            onClick={(e) => { e.stopPropagation(); onSelect(product); }}
            className="font-mono text-[10px] text-white/25 hover:text-white/55 active:text-white/55 transition-colors tracking-widest uppercase py-2"
          >
            Details ↗
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function Gallery() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isTouch = useIsTouch();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [scrollPct, setScrollPct] = useState(0);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container || e.deltaY === 0) return;
    const isAtLeft = container.scrollLeft === 0;
    const isAtRight = container.scrollLeft + container.clientWidth >= container.scrollWidth - 2;
    if ((isAtLeft && e.deltaY < 0) || (isAtRight && e.deltaY > 0)) return;
    e.preventDefault();
    container.scrollLeft += e.deltaY * 1.3;
  };

  const handleScroll = () => {
    const container = containerRef.current;
    if (!container) return;
    const max = container.scrollWidth - container.clientWidth;
    setScrollPct(max > 0 ? container.scrollLeft / max : 0);
  };

  useEffect(() => {
    const c = containerRef.current;
    if (c) c.addEventListener("scroll", handleScroll, { passive: true });
    return () => { if (c) c.removeEventListener("scroll", handleScroll); };
  }, []);

  return (
    <>
      <section id="roasts" className="py-32 w-full relative z-10 overflow-hidden">
        <div className="px-6 md:px-14 max-w-[1600px] mx-auto mb-16">
          <span className="mono-label text-white/40">02 // SINGLE-ORIGIN COLLECTION</span>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <motion.h2
              className="text-4xl md:text-5xl font-medium tracking-tight text-white mt-1"
              whileHover={{ x: 4 }}
              transition={{ duration: 0.2 }}
            >
              <GlitchText text="TENBIN" />
            </motion.h2>
            <span className="font-mono text-xs text-white/30 tracking-widest uppercase">
              {isTouch ? "Swipe · Tap to inspect →" : "Scroll or wheel · Click to inspect →"}
            </span>
          </div>

          <div className="mt-6 h-px bg-white/5 rounded-full overflow-hidden max-w-[200px]">
            <motion.div
              className="h-full rounded-full"
              style={{ background: "linear-gradient(90deg, #C77800, #FFA726)", width: `${scrollPct * 100}%` }}
              transition={{ duration: 0.15 }}
            />
          </div>
        </div>

        <div
          ref={containerRef}
          onWheel={handleWheel}
          className="flex gap-6 px-6 md:px-14 pb-10 overflow-x-auto hide-scrollbar snap-x snap-mandatory"
          style={{ touchAction: "pan-x" }}
        >
          {products.map((product, idx) => (
            <ProductCard key={idx} product={product} idx={idx} onSelect={setSelectedProduct} />
          ))}
          <div className="min-w-[2rem]" />
        </div>
      </section>

      <AnimatePresence>
        {selectedProduct && (
          <ProductDetailModal product={selectedProduct} onClose={() => setSelectedProduct(null)} />
        )}
      </AnimatePresence>
    </>
  );
}
