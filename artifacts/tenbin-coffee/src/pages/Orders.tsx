import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useAuth } from "@/store/auth";

const API = `${import.meta.env.BASE_URL}api`.replace(/\/+/g, "/").replace(":/", "://");

interface Order {
  id: number;
  order_id: string;
  items: { name: string; sku: string; qty: number; price: number }[];
  shipping: { name: string; email: string; address: string; city: string; zip: string; country: string };
  subtotal: string;
  shipping_cost: string;
  total: string;
  status: string;
  created_at: string;
}

const STATUS_COLORS: Record<string, string> = {
  processing: "#FFA726",
  shipped: "#60A5FA",
  delivered: "#4ADE80",
  cancelled: "#F87171",
};

const STATUS_LABELS: Record<string, string> = {
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function Orders() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    document.body.style.backgroundColor = "#0A0908";
    document.body.style.color = "white";
    return () => {
      document.body.style.backgroundColor = "";
      document.body.style.color = "";
    };
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate("/login");
      return;
    }
    fetch(`${API}/orders`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        if (data.orders) setOrders(data.orders);
        else setError(data.error || "Failed to load orders.");
      })
      .catch(() => setError("Network error. Please try again."))
      .finally(() => setLoading(false));
  }, [user, authLoading, navigate]);

  const formatDate = (iso: string) => {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric",
    });
  };

  return (
    <div
      className="min-h-screen px-4 py-16 relative overflow-hidden"
      style={{ background: "#0A0908" }}
    >
      {/* Background grid */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(255,167,38,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,167,38,0.03) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(255,167,38,0.04) 0%, transparent 70%)" }}
      />

      <div className="relative z-10 max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <a href="/" className="flex items-baseline gap-1.5 mb-6 inline-flex">
              <span className="font-sans font-bold text-lg tracking-[0.16em] text-white">TENBIN</span>
              <span className="font-mono text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>_ai</span>
            </a>
            <div className="mt-2">
              <span className="font-mono text-[10px] tracking-widest uppercase block mb-1" style={{ color: "rgba(255,167,38,0.5)" }}>
                {">"} MY ORDERS
              </span>
              <h1 className="text-2xl font-medium text-white">Order History</h1>
            </div>
          </div>
          <button
            onClick={() => navigate("/")}
            className="font-mono text-xs text-white/40 hover:text-white transition-colors tracking-widest uppercase px-4 py-2 rounded"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
          >
            ← Back
          </button>
        </div>

        {/* Content */}
        {loading || authLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-8 h-8 rounded border-2 border-t-transparent"
              style={{ borderColor: "rgba(255,167,38,0.4)", borderTopColor: "transparent" }}
            />
            <p className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
              Loading orders...
            </p>
          </div>
        ) : error ? (
          <div
            className="rounded-xl px-6 py-5 font-mono text-sm"
            style={{ background: "rgba(248,113,113,0.07)", border: "1px solid rgba(248,113,113,0.2)", color: "#F87171" }}
          >
            ✕ {error}
          </div>
        ) : orders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-24 gap-5 text-center"
          >
            <div
              className="w-20 h-20 rounded flex items-center justify-center text-3xl"
              style={{ background: "rgba(255,167,38,0.07)", border: "1px solid rgba(255,167,38,0.15)" }}
            >
              ☕
            </div>
            <div>
              <p className="text-white font-medium text-lg mb-1">No orders yet</p>
              <p className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                Your order history will appear here after your first purchase.
              </p>
            </div>
            <button
              onClick={() => navigate("/")}
              className="font-mono text-sm font-semibold px-6 py-3 rounded bg-white text-black hover:shadow-[0_0_30px_rgba(255,255,255,0.1)] transition-all"
            >
              Browse Roasts →
            </button>
          </motion.div>
        ) : (
          <div className="flex flex-col gap-4">
            <AnimatePresence>
              {orders.map((order, idx) => (
                <motion.div
                  key={order.order_id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  className="rounded-2xl overflow-hidden"
                  style={{
                    background: "rgba(255,255,255,0.025)",
                    border: "1px solid rgba(255,255,255,0.07)",
                  }}
                >
                  {/* Order header */}
                  <div
                    className="flex items-center justify-between px-6 py-4 border-b"
                    style={{ borderColor: "rgba(255,255,255,0.05)" }}
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <span className="font-mono text-[10px] tracking-widest uppercase block" style={{ color: "rgba(255,255,255,0.3)" }}>
                          Order ID
                        </span>
                        <span className="font-mono text-sm" style={{ color: "#FFA726" }}>{order.order_id}</span>
                      </div>
                      <div className="hidden sm:block h-8 w-px" style={{ background: "rgba(255,255,255,0.07)" }} />
                      <div className="hidden sm:block">
                        <span className="font-mono text-[10px] tracking-widest uppercase block" style={{ color: "rgba(255,255,255,0.3)" }}>
                          Date
                        </span>
                        <span className="font-mono text-xs text-white/70">{formatDate(order.created_at)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className="font-mono text-[10px] tracking-widest uppercase px-2.5 py-1 rounded-full"
                        style={{
                          color: STATUS_COLORS[order.status] || "#FFA726",
                          background: `${STATUS_COLORS[order.status] || "#FFA726"}14`,
                          border: `1px solid ${STATUS_COLORS[order.status] || "#FFA726"}30`,
                        }}
                      >
                        {STATUS_LABELS[order.status] || order.status}
                      </span>
                      <span className="font-mono text-base text-white">${parseFloat(order.total).toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Items */}
                  <div className="px-6 py-4 flex flex-col gap-2">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between items-center">
                        <span className="text-sm text-white/60 truncate max-w-[220px]">
                          {item.name} <span className="font-mono text-xs text-white/30">× {item.qty}</span>
                        </span>
                        <span className="font-mono text-xs" style={{ color: "rgba(255,167,38,0.75)" }}>
                          ${item.price * item.qty}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Footer */}
                  <div
                    className="flex items-center justify-between px-6 py-3 border-t"
                    style={{ borderColor: "rgba(255,255,255,0.05)" }}
                  >
                    <span className="font-mono text-[10px] text-white/25">
                      Ships to {order.shipping.city}, {order.shipping.country}
                    </span>
                    <button
                      onClick={() => navigate(`/tracking/${order.order_id}`)}
                      className="font-mono text-[10px] tracking-widest uppercase transition-colors hover:text-white"
                      style={{ color: "rgba(255,167,38,0.6)" }}
                    >
                      Track →
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
