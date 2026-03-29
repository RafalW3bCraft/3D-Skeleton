import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/store/cart";
import { Cube3D } from "@/components/Cube3D";

export function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQty, total, count, openCheckout } =
    useCartStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm"
            onClick={closeCart}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 36 }}
            className="fixed top-0 right-0 h-full w-full max-w-[440px] z-[201] flex flex-col"
            style={{
              background: "rgba(10,9,8,0.96)",
              backdropFilter: "blur(24px)",
              borderLeft: "1px solid rgba(255,255,255,0.07)",
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-8 py-7 border-b"
              style={{ borderColor: "rgba(255,255,255,0.06)" }}
            >
              <div>
                <span
                  className="font-mono text-[10px] tracking-widest uppercase block mb-0.5"
                  style={{ color: "rgba(255,167,38,0.5)" }}
                >
                  {">"} YOUR ORDER
                </span>
                <h2 className="text-white font-medium text-lg tracking-tight">
                  Test-Shop{" "}
                  <span
                    className="font-mono text-sm"
                    style={{ color: "rgba(255,255,255,0.32)" }}
                  >
                    [{count()}]
                  </span>
                </h2>
              </div>
              <button
                onClick={closeCart}
                className="w-8 h-8 flex items-center justify-center rounded text-white/40 hover:text-white transition-colors"
                style={{ border: "1px solid rgba(255,255,255,0.08)" }}
              >
                ✕
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-8 py-6 flex flex-col gap-5">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-5 text-center">
                  <div className="opacity-50 scale-75 origin-center">
                    <Cube3D size={70} label="EMPTY" autoRotate />
                  </div>
                  <p
                    className="font-mono text-sm tracking-widest uppercase"
                    style={{ color: "rgba(255,255,255,0.22)" }}
                  >
                    Lorem ipsum dolor
                  </p>
                  <button
                    onClick={closeCart}
                    className="font-mono text-xs text-white/40 hover:text-white transition-colors border-b pb-0.5"
                    style={{ borderColor: "rgba(255,255,255,0.2)" }}
                  >
                    Browse Roasts →
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <motion.div
                    key={item.sku}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="flex gap-4 items-start"
                  >
                    {/* Mini cube */}
                    <div
                      className="flex-shrink-0 rounded-xl flex items-center justify-center overflow-hidden"
                      style={{
                        width: 72,
                        height: 72,
                        background: `radial-gradient(ellipse at 50% 50%, ${item.accent}22 0%, transparent 70%)`,
                        border: `1px solid ${item.accent}22`,
                      }}
                    >
                      <Cube3D size={30} label={item.sku.split("-")[1]} accentColor={`${item.accent}44`} autoRotate />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-medium leading-tight truncate">
                        {item.name}
                      </p>
                      <p
                        className="font-mono text-[10px] tracking-widest uppercase mt-0.5"
                        style={{ color: `${item.accent}99` }}
                      >
                        {item.roast}
                      </p>
                      <p
                        className="font-mono text-xs mt-1"
                        style={{ color: "rgba(255,255,255,0.35)" }}
                      >
                        ${item.price}.00 / bag
                      </p>

                      {/* Qty controls */}
                      <div className="flex items-center gap-3 mt-2.5">
                        <button
                          onClick={() => updateQty(item.sku, item.qty - 1)}
                          className="w-6 h-6 flex items-center justify-center rounded text-white/60 hover:text-white transition-colors text-sm"
                          style={{ border: "1px solid rgba(255,255,255,0.1)" }}
                        >
                          −
                        </button>
                        <span
                          className="font-mono text-sm w-4 text-center"
                          style={{ color: "rgba(255,255,255,0.7)" }}
                        >
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.sku, item.qty + 1)}
                          className="w-6 h-6 flex items-center justify-center rounded text-white/60 hover:text-white transition-colors text-sm"
                          style={{ border: "1px solid rgba(255,255,255,0.1)" }}
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeItem(item.sku)}
                          className="ml-auto font-mono text-[10px] text-white/25 hover:text-red-400 transition-colors tracking-widest uppercase"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    {/* Line total */}
                    <div
                      className="flex-shrink-0 font-mono text-sm pt-0.5"
                      style={{ color: "rgba(255,167,38,0.85)" }}
                    >
                      ${item.price * item.qty}
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div
                className="px-8 py-7 border-t flex flex-col gap-4"
                style={{ borderColor: "rgba(255,255,255,0.06)" }}
              >
                <div className="flex justify-between items-baseline">
                  <span
                    className="font-mono text-xs tracking-widest uppercase"
                    style={{ color: "rgba(255,255,255,0.35)" }}
                  >
                    Subtotal
                  </span>
                  <motion.span
                    key={total()}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-mono text-xl text-white"
                  >
                    ${total()}.00
                  </motion.span>
                </div>
                <p
                  className="font-mono text-[10px] tracking-widest text-center uppercase"
                  style={{ color: "rgba(255,255,255,0.18)" }}
                >
                  {total() >= 40 ? "✓ Free shipping applied" : `Add $${40 - total()} for free shipping`}
                </p>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={openCheckout}
                  className="w-full py-4 font-mono text-sm font-semibold tracking-widest uppercase bg-white text-black rounded hover:shadow-[0_0_40px_rgba(255,255,255,0.12)] transition-all duration-300 hover:scale-[1.01]"
                >
                  Proceed to Checkout →
                </motion.button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
