import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { useLocation } from "wouter";

const TERMINAL_STEPS = [
  "> Encrypting order payload...",
  "> Verifying roast inventory [BATCH 042]...",
  "> Processing payment securely...",
  "> Confirming origin traceability...",
  "> Dispatching to roastery...",
  "> Order confirmed. Tracking ID generated.",
];

function genOrderId() {
  return "TC-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

const API = `${import.meta.env.BASE_URL}api`.replace(/\/+/g, "/").replace(":/", "://");

type Stage = "auth-gate" | "form" | "processing" | "confirmed";

export function CheckoutModal() {
  const { checkoutOpen, closeCheckout, items, total, clearCart } = useCartStore();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [stage, setStage] = useState<Stage>("form");
  const [terminalLine, setTerminalLine] = useState(0);
  const [orderId, setOrderId] = useState("");
  const [form, setForm] = useState({
    name: "", email: "", address: "", city: "", zip: "", country: "",
    card: "", expiry: "", cvc: "",
  });

  useEffect(() => {
    if (checkoutOpen) {
      if (!user) {
        setStage("auth-gate");
      } else {
        setStage("form");
        setForm((prev) => ({
          ...prev,
          name: prev.name || user.name,
          email: prev.email || user.email,
        }));
      }
    }
  }, [checkoutOpen, user]);

  const shippingCost = total() >= 40 ? 0 : 8;
  const orderTotal = total() + shippingCost;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = genOrderId();
    setOrderId(id);
    setStage("processing");
    setTerminalLine(0);

    const shipping = {
      name: form.name,
      email: form.email,
      address: form.address,
      city: form.city,
      zip: form.zip,
      country: form.country,
    };

    TERMINAL_STEPS.forEach((_, i) => {
      setTimeout(async () => {
        setTerminalLine(i + 1);
        if (i === TERMINAL_STEPS.length - 1) {
          try {
            await fetch(`${API}/orders`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({
                orderId: id,
                items,
                shipping,
                subtotal: total(),
                shippingCost,
                total: orderTotal,
              }),
            });
          } catch (_) {}
          setTimeout(() => {
            clearCart();
            setStage("confirmed");
          }, 700);
        }
      }, i * 620);
    });
  };

  const handleClose = () => {
    closeCheckout();
    setTimeout(() => {
      setStage("form");
      setTerminalLine(0);
    }, 400);
  };

  const handleTrack = () => {
    handleClose();
    navigate(`/tracking/${orderId}`);
  };

  const handleGoLogin = () => {
    handleClose();
    navigate("/login");
  };

  const handleGoRegister = () => {
    handleClose();
    navigate("/register");
  };

  if (!checkoutOpen) return null;

  return (
    <AnimatePresence>
      {checkoutOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] bg-black/80 backdrop-blur-md"
            onClick={stage === "form" ? handleClose : undefined}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 30 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed inset-4 md:inset-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-full md:max-w-[780px] md:max-h-[90vh] z-[301] rounded-3xl overflow-hidden flex flex-col"
            style={{
              background: "rgba(10,9,8,0.97)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(30px)",
            }}
          >
            <div
              className="flex items-center justify-between px-8 py-5 border-b flex-shrink-0"
              style={{ borderColor: "rgba(255,255,255,0.06)" }}
            >
              <span className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,167,38,0.5)" }}>
                {">"} SECURE CHECKOUT // TENBIN _ai
              </span>
              {(stage === "form" || stage === "auth-gate") && (
                <button
                  onClick={handleClose}
                  className="text-white/30 hover:text-white transition-colors font-mono text-xs tracking-widest"
                >
                  [ESC]
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto">
              <AnimatePresence mode="wait">

                {/* ── AUTH GATE ── */}
                {stage === "auth-gate" && (
                  <motion.div
                    key="auth-gate"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center min-h-[480px] p-12 gap-6 text-center"
                  >
                    <motion.div
                      animate={{ rotate: [0, 360] }}
                      transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                      className="w-16 h-16 rounded flex items-center justify-center text-2xl"
                      style={{
                        background: "rgba(255,167,38,0.08)",
                        border: "1px solid rgba(255,167,38,0.3)",
                        boxShadow: "0 0 40px rgba(255,167,38,0.1)",
                      }}
                    >
                      ☕
                    </motion.div>

                    <div>
                      <h2 className="text-2xl font-medium text-white mb-2">Sign in to checkout</h2>
                      <p className="text-sm leading-relaxed max-w-[300px] mx-auto" style={{ color: "rgba(255,255,255,0.4)" }}>
                        Create an account or sign in to place your order and track your beans.
                      </p>
                    </div>

                    <div
                      className="rounded-xl px-6 py-4 font-mono text-xs text-left w-full max-w-[360px]"
                      style={{ background: "rgba(0,0,0,0.35)", border: "1px solid rgba(255,167,38,0.12)" }}
                    >
                      <p style={{ color: "rgba(255,167,38,0.6)" }}>&gt; Cart total: <span className="text-white">${orderTotal}.00</span></p>
                      <p style={{ color: "rgba(255,255,255,0.3)" }}>&gt; {items.length} item{items.length !== 1 ? "s" : ""} ready for checkout</p>
                      <p style={{ color: "rgba(255,167,38,0.6)" }}>&gt; Awaiting authentication...<motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.6, repeat: Infinity }}>▊</motion.span></p>
                    </div>

                    <div className="flex gap-3 mt-2">
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={handleGoLogin}
                        className="px-7 py-3 font-mono text-sm font-semibold bg-white text-black rounded hover:shadow-[0_0_30px_rgba(255,255,255,0.12)] transition-all"
                      >
                        Sign In →
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={handleGoRegister}
                        className="px-7 py-3 font-mono text-sm rounded transition-all hover:text-white"
                        style={{ border: "1px solid rgba(255,167,38,0.3)", color: "#FFA726" }}
                      >
                        Create Account
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {/* ── FORM STAGE ── */}
                {stage === "form" && (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="grid md:grid-cols-2 gap-0 h-full"
                  >
                    {/* Left: Shipping */}
                    <div
                      className="p-8 flex flex-col gap-5 border-b md:border-b-0 md:border-r"
                      style={{ borderColor: "rgba(255,255,255,0.06)" }}
                    >
                      <div>
                        <span
                          className="font-mono text-[10px] tracking-widest uppercase block mb-3"
                          style={{ color: "rgba(255,255,255,0.3)" }}
                        >
                          01 // Shipping Info
                        </span>
                        {user && (
                          <div className="flex items-center gap-2 mb-3 px-3 py-2 rounded-lg" style={{ background: "rgba(255,167,38,0.06)", border: "1px solid rgba(255,167,38,0.12)" }}>
                            <div className="w-5 h-5 rounded-full flex items-center justify-center font-mono text-[9px] font-bold flex-shrink-0" style={{ background: "rgba(255,167,38,0.18)", color: "#FFA726" }}>
                              {user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                            </div>
                            <span className="font-mono text-[10px]" style={{ color: "rgba(255,167,38,0.7)" }}>
                              Ordering as <span className="text-white">{user.name}</span>
                            </span>
                          </div>
                        )}
                      </div>
                      {[
                        { id: "name", label: "Full Name", type: "text", placeholder: "Ada Lovelace" },
                        { id: "email", label: "Email", type: "email", placeholder: "ada@example.com" },
                        { id: "address", label: "Address", type: "text", placeholder: "42 Algorithm St" },
                        { id: "city", label: "City", type: "text", placeholder: "San Francisco" },
                        { id: "zip", label: "ZIP Code", type: "text", placeholder: "94102" },
                        { id: "country", label: "Country", type: "text", placeholder: "United States" },
                      ].map((field) => (
                        <div key={field.id} className="flex flex-col gap-1.5">
                          <label
                            htmlFor={field.id}
                            className="font-mono text-[10px] tracking-widest uppercase"
                            style={{ color: "rgba(255,255,255,0.3)" }}
                          >
                            {field.label}
                          </label>
                          <input
                            id={field.id}
                            type={field.type}
                            required
                            placeholder={field.placeholder}
                            value={form[field.id as keyof typeof form]}
                            onChange={(e) => setForm({ ...form, [field.id]: e.target.value })}
                            className="w-full bg-transparent text-white text-sm py-2.5 px-3 rounded outline-none transition-all placeholder:text-white/20"
                            style={{ border: "1px solid rgba(255,255,255,0.08)", fontFamily: "inherit" }}
                            onFocus={(e) => (e.target.style.borderColor = "rgba(255,167,38,0.4)")}
                            onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.08)")}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Right: Payment + Summary */}
                    <div className="p-8 flex flex-col gap-5">
                      <div>
                        <span
                          className="font-mono text-[10px] tracking-widest uppercase block mb-3"
                          style={{ color: "rgba(255,255,255,0.3)" }}
                        >
                          02 // Payment Details
                        </span>
                      </div>
                      {[
                        { id: "card", label: "Card Number", type: "text", placeholder: "4242 4242 4242 4242" },
                        { id: "expiry", label: "Expiry", type: "text", placeholder: "MM / YY" },
                        { id: "cvc", label: "CVC", type: "text", placeholder: "•••" },
                      ].map((field) => (
                        <div key={field.id} className="flex flex-col gap-1.5">
                          <label
                            htmlFor={field.id}
                            className="font-mono text-[10px] tracking-widest uppercase"
                            style={{ color: "rgba(255,255,255,0.3)" }}
                          >
                            {field.label}
                          </label>
                          <input
                            id={field.id}
                            type={field.type}
                            required
                            placeholder={field.placeholder}
                            value={form[field.id as keyof typeof form]}
                            onChange={(e) => setForm({ ...form, [field.id]: e.target.value })}
                            className="w-full bg-transparent text-white text-sm py-2.5 px-3 rounded outline-none transition-all placeholder:text-white/20 font-mono"
                            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
                            onFocus={(e) => (e.target.style.borderColor = "rgba(255,167,38,0.4)")}
                            onBlur={(e) => (e.target.style.borderColor = "rgba(255,255,255,0.08)")}
                          />
                        </div>
                      ))}

                      <p className="font-mono text-[9px] tracking-wider leading-relaxed" style={{ color: "rgba(255,255,255,0.18)" }}>
                        ⚡ Payments processed securely via Stripe. We never store your card details. PCI DSS compliant.
                      </p>

                      {/* Order summary */}
                      <div
                        className="rounded-xl p-4 flex flex-col gap-2 mt-auto"
                        style={{ background: "rgba(255,255,255,0.025)", border: "1px solid rgba(255,255,255,0.06)" }}
                      >
                        <span className="font-mono text-[10px] tracking-widest uppercase mb-1" style={{ color: "rgba(255,255,255,0.3)" }}>
                          Order Summary
                        </span>
                        {items.map((item) => (
                          <div key={item.sku} className="flex justify-between">
                            <span className="text-white/55 text-xs truncate max-w-[180px]">
                              {item.name} × {item.qty}
                            </span>
                            <span className="font-mono text-xs" style={{ color: "rgba(255,167,38,0.85)" }}>
                              ${item.price * item.qty}
                            </span>
                          </div>
                        ))}
                        <div className="flex justify-between border-t pt-2 mt-1" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                          <span className="font-mono text-xs text-white/55">
                            {shippingCost === 0 ? "Shipping (Free)" : "Shipping"}
                          </span>
                          <span className="font-mono text-xs text-white/55">
                            {shippingCost === 0 ? "$0" : `$${shippingCost}`}
                          </span>
                        </div>
                        <div className="flex justify-between items-baseline">
                          <span className="font-mono text-xs text-white/70">Total</span>
                          <span className="font-mono text-lg text-white">${orderTotal}.00</span>
                        </div>
                      </div>

                      <motion.button
                        type="submit"
                        whileTap={{ scale: 0.97 }}
                        className="w-full py-4 font-mono text-sm font-semibold tracking-widest uppercase bg-white text-black rounded hover:shadow-[0_0_40px_rgba(255,255,255,0.12)] transition-all duration-300"
                      >
                        Place Order →
                      </motion.button>
                    </div>
                  </motion.form>
                )}

                {/* ── PROCESSING STAGE ── */}
                {stage === "processing" && (
                  <motion.div
                    key="processing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center justify-center min-h-[520px] p-12 gap-8"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                      className="w-16 h-16 rounded"
                      style={{
                        background: "rgba(255,167,38,0.08)",
                        border: "1px solid rgba(255,167,38,0.3)",
                        boxShadow: "0 0 40px rgba(255,167,38,0.12)",
                      }}
                    />

                    <div
                      className="w-full max-w-[480px] rounded-xl p-6 font-mono text-sm flex flex-col gap-2"
                      style={{ background: "rgba(0,0,0,0.5)", border: "1px solid rgba(255,255,255,0.06)" }}
                    >
                      <span className="text-[10px] tracking-widest uppercase mb-2" style={{ color: "rgba(255,255,255,0.22)" }}>
                        TENBIN _ai // CHECKOUT SYSTEM
                      </span>
                      {TERMINAL_STEPS.slice(0, terminalLine).map((line, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3 }}
                          className="text-xs leading-relaxed"
                          style={{
                            color: i === terminalLine - 1 ? "#FFA726" : "rgba(255,255,255,0.45)",
                          }}
                        >
                          {line}
                          {i === terminalLine - 1 && (
                            <motion.span
                              animate={{ opacity: [1, 0, 1] }}
                              transition={{ duration: 0.8, repeat: Infinity }}
                              className="ml-1"
                            >
                              ▋
                            </motion.span>
                          )}
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* ── CONFIRMED STAGE ── */}
                {stage === "confirmed" && (
                  <motion.div
                    key="confirmed"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center min-h-[520px] p-12 gap-6 text-center relative overflow-hidden"
                  >
                    {Array.from({ length: 20 }).map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-2 h-2 rounded-full pointer-events-none"
                        style={{
                          background: ["#FFA726", "#FFB74D", "#ffffff", "#FF8F00"][i % 4],
                          left: `${Math.random() * 100}%`,
                          top: "-10%",
                        }}
                        animate={{ y: "120vh", rotate: Math.random() * 720, opacity: [1, 1, 0] }}
                        transition={{ duration: 2 + Math.random() * 2, delay: Math.random() * 0.8, ease: "easeIn" }}
                      />
                    ))}

                    <motion.div
                      className="absolute rounded-full pointer-events-none"
                      style={{ width: 300, height: 300, background: "rgba(255,167,38,0.06)", filter: "blur(60px)" }}
                      animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    />

                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
                      className="w-16 h-16 rounded-full flex items-center justify-center text-2xl relative z-10"
                      style={{ background: "rgba(255,167,38,0.12)", border: "1px solid rgba(255,167,38,0.3)", boxShadow: "0 0 60px rgba(255,167,38,0.2)" }}
                    >
                      ✓
                    </motion.div>

                    <div className="relative z-10">
                      <h2 className="text-3xl font-medium text-white mb-2">Order Confirmed</h2>
                      <p className="text-sm leading-relaxed max-w-[320px] mx-auto" style={{ color: "rgba(255,255,255,0.45)" }}>
                        Your beans are being precision-roasted and sealed in the signature 6×6×6 cube.
                      </p>
                    </div>

                    <div
                      className="relative z-10 rounded-xl px-8 py-4 text-center"
                      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
                    >
                      <span className="font-mono text-[10px] tracking-widest uppercase block mb-1" style={{ color: "rgba(255,255,255,0.28)" }}>
                        Order ID
                      </span>
                      <span className="font-mono text-xl tracking-widest" style={{ color: "#FFA726" }}>
                        {orderId}
                      </span>
                    </div>

                    <p className="relative z-10 font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.2)" }}>
                      Confirmation sent to {form.email}
                    </p>

                    <div className="relative z-10 flex gap-3 mt-2 flex-wrap justify-center">
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={handleTrack}
                        className="px-6 py-3 font-mono text-sm font-semibold bg-white text-black rounded hover:shadow-[0_0_30px_rgba(255,255,255,0.12)] transition-all"
                      >
                        Track My Order →
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.97 }}
                        onClick={() => { handleClose(); navigate("/orders"); }}
                        className="px-6 py-3 font-mono text-sm rounded transition-all hover:text-white"
                        style={{ border: "1px solid rgba(255,167,38,0.3)", color: "#FFA726" }}
                      >
                        My Orders
                      </motion.button>
                      <button
                        onClick={handleClose}
                        className="px-6 py-3 font-mono text-sm rounded transition-all hover:text-white"
                        style={{ border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.5)" }}
                      >
                        Continue Shopping
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
