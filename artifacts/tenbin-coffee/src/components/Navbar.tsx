import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useLocation } from "wouter";
import { useCartStore } from "@/store/cart";
import { useAuth } from "@/store/auth";

function scrollToSection(href: string) {
  const id = href.replace("#", "");
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.hash = href;
  }
}

/* ─── 3D rotating logo cube ─── */
function LogoCube() {
  const rotX = useMotionValue(0);
  const rotY = useMotionValue(0);
  const springX = useSpring(rotX, { stiffness: 200, damping: 20 });
  const springY = useSpring(rotY, { stiffness: 200, damping: 20 });

  const handleMouseEnter = () => { rotX.set(-15); rotY.set(20); };
  const handleMouseLeave = () => { rotX.set(0); rotY.set(0); };

  return (
    <motion.div
      style={{ perspective: 400 }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <motion.div
        style={{
          rotateX: springX,
          rotateY: springY,
          transformStyle: "preserve-3d",
        }}
        className="relative"
      >
        <span className="font-sans font-bold text-lg tracking-[0.18em] text-white"
          style={{ textShadow: "0 0 20px rgba(255,167,38,0.4)" }}>
          TENBIN
        </span>
        <motion.span
          className="ml-1.5 font-mono text-xs"
          style={{ color: "rgba(255,167,38,0.5)" }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
        >
          ◈
        </motion.span>
      </motion.div>
    </motion.div>
  );
}

/* ─── Magnetic nav link ─── */
function MagneticLink({ label, onClick }: { label: string; onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 25 });
  const springY = useSpring(y, { stiffness: 300, damping: 25 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    x.set((e.clientX - cx) * 0.3);
    y.set((e.clientY - cy) * 0.3);
  };

  const handleMouseLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.button
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ x: springX, y: springY }}
      className="relative group/link font-mono text-xs tracking-[0.2em] uppercase text-white/50 hover:text-white transition-colors duration-300"
      whileHover={{ scale: 1.05 }}
    >
      {label}
      <motion.span
        className="absolute -bottom-1 left-0 h-px bg-gradient-to-r from-amber-400 to-cyan-400"
        initial={{ width: 0 }}
        whileHover={{ width: "100%" }}
        transition={{ duration: 0.25 }}
      />
      <motion.span
        className="absolute inset-0 rounded"
        style={{ background: "radial-gradient(ellipse at center, rgba(255,167,38,0.08) 0%, transparent 70%)" }}
        initial={{ opacity: 0 }}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      />
    </motion.button>
  );
}

/* ─── Glowing scan line ─── */
function NavGlow({ scrolled }: { scrolled: boolean }) {
  return (
    <AnimatePresence>
      {scrolled && (
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          exit={{ opacity: 0, scaleX: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute bottom-0 left-0 w-full h-px pointer-events-none"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(255,167,38,0.5) 30%, rgba(0,229,255,0.5) 70%, transparent)",
            boxShadow: "0 0 12px rgba(255,167,38,0.3), 0 0 24px rgba(0,229,255,0.2)",
          }}
        />
      )}
    </AnimatePresence>
  );
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { count, openCart } = useCartStore();
  const { user, logout } = useAuth();
  const [location, navigate] = useLocation();
  const cartCount = count();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = () => setUserMenuOpen(false);
    if (userMenuOpen) document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [userMenuOpen]);

  const handleNavLink = useCallback((href: string) => {
    setMobileOpen(false);
    if (location !== "/" && !location.startsWith("/#")) {
      navigate("/");
      setTimeout(() => scrollToSection(href), 350);
    } else {
      scrollToSection(href);
    }
  }, [location, navigate]);

  const handleLogoClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    if (location === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      navigate("/");
    }
  }, [location, navigate]);

  const links = [
    { label: "Roasts", href: "#roasts" },
    { label: "Finder", href: "#finder" },
  ];

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await logout();
  };

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "";

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 w-full z-[100]"
        style={{ perspective: 1200 }}
      >
        <motion.div
          className={`w-full px-6 md:px-14 py-4 flex justify-between items-center relative transition-all duration-500 ${
            scrolled
              ? "bg-black/80 backdrop-blur-2xl"
              : "bg-transparent"
          }`}
          style={scrolled ? { boxShadow: "0 0 40px rgba(0,0,0,0.6)" } : {}}
        >
          <NavGlow scrolled={scrolled} />

          {/* Logo */}
          <a href="/" onClick={handleLogoClick} className="select-none flex items-center gap-2">
            <LogoCube />
          </a>

          {/* Desktop nav */}
          <ul className="hidden md:flex gap-10 list-none items-center">
            {links.map((link) => (
              <li key={link.href}>
                <MagneticLink label={link.label} onClick={() => handleNavLink(link.href)} />
              </li>
            ))}
          </ul>

          {/* Right actions */}
          <div className="flex items-center gap-5">
            {/* 3D Cart button */}
            <motion.button
              onClick={openCart}
              whileHover={{ scale: 1.08, rotateY: 8 }}
              whileTap={{ scale: 0.92 }}
              style={{ perspective: 400, transformStyle: "preserve-3d" }}
              className="relative font-mono text-xs tracking-[0.2em] uppercase text-white/50 hover:text-white transition-colors duration-300"
            >
              <span>CART</span>
              <AnimatePresence>
                {cartCount > 0 ? (
                  <motion.span
                    key="count"
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 90 }}
                    className="ml-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full font-mono text-[10px] font-bold"
                    style={{
                      background: "linear-gradient(135deg, #FFA726, #FF6B35)",
                      color: "#000",
                      boxShadow: "0 0 12px rgba(255,167,38,0.6)",
                    }}
                  >
                    {cartCount}
                  </motion.span>
                ) : (
                  <span className="ml-1 font-mono text-[10px] text-white/25">[0]</span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Auth */}
            {user ? (
              <div className="relative hidden md:block">
                <motion.button
                  onClick={(e) => { e.stopPropagation(); setUserMenuOpen(!userMenuOpen); }}
                  whileHover={{ scale: 1.04, rotateY: 5 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 rounded-full pl-1 pr-3 py-1 transition-all duration-200"
                  style={{
                    perspective: 400,
                    background: userMenuOpen ? "rgba(255,167,38,0.12)" : "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.07)",
                    boxShadow: userMenuOpen ? "0 0 20px rgba(255,167,38,0.15)" : "none",
                  }}
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-bold flex-shrink-0"
                    style={{
                      background: "rgba(255,167,38,0.15)",
                      color: "#FFA726",
                      border: "1px solid rgba(255,167,38,0.3)",
                      boxShadow: "0 0 10px rgba(255,167,38,0.2)",
                    }}
                  >
                    {initials}
                  </div>
                  <span className="font-mono text-xs text-white/60 truncate max-w-[90px]">{user.name.split(" ")[0]}</span>
                  <motion.span
                    animate={{ rotate: userMenuOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    className="font-mono text-[10px] text-white/30"
                  >▾</motion.span>
                </motion.button>

                <AnimatePresence>
                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, rotateX: -15, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, rotateX: -15, scale: 0.96 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute right-0 top-full mt-2 w-52 rounded-xl overflow-hidden"
                      style={{
                        background: "rgba(8,7,6,0.98)",
                        border: "1px solid rgba(255,255,255,0.07)",
                        backdropFilter: "blur(24px)",
                        boxShadow: "0 24px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,167,38,0.05)",
                        transformOrigin: "top right",
                        perspective: 800,
                      }}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="px-4 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                        <p className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,167,38,0.5)" }}>Signed in as</p>
                        <p className="text-sm text-white font-medium mt-0.5 truncate">{user.name}</p>
                        <p className="font-mono text-[11px] truncate" style={{ color: "rgba(255,255,255,0.3)" }}>{user.email}</p>
                      </div>
                      <div className="p-1.5 flex flex-col">
                        <button
                          onClick={() => { setUserMenuOpen(false); navigate("/orders"); }}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-xs text-white/50 hover:text-white hover:bg-white/5 transition-all duration-150 w-full text-left"
                        >
                          <span>☕</span> Orders
                        </button>
                        <button
                          onClick={() => { setUserMenuOpen(false); handleNavLink("#finder"); }}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-xs text-white/50 hover:text-white hover:bg-white/5 transition-all duration-150 w-full text-left"
                        >
                          <span>◈</span> Finder
                        </button>
                        <div className="h-px my-1" style={{ background: "rgba(255,255,255,0.05)" }} />
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-xs text-left transition-all duration-150 w-full hover:bg-red-500/5"
                          style={{ color: "rgba(248,113,113,0.6)" }}
                          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#F87171"; }}
                          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "rgba(248,113,113,0.6)"; }}
                        >
                          <span>↩</span> Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <motion.button
                  onClick={() => navigate("/login")}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="font-mono text-xs text-white/40 hover:text-white transition-colors duration-200 tracking-[0.15em] uppercase px-3 py-1.5"
                >
                  Login
                </motion.button>
                <motion.button
                  onClick={() => navigate("/register")}
                  whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(255,167,38,0.3)" }}
                  whileTap={{ scale: 0.96 }}
                  className="font-mono text-xs font-semibold px-4 py-1.5 rounded-lg transition-all duration-200"
                  style={{
                    background: "linear-gradient(135deg, rgba(255,167,38,0.15), rgba(255,107,53,0.1))",
                    color: "#FFA726",
                    border: "1px solid rgba(255,167,38,0.25)",
                  }}
                >
                  Join
                </motion.button>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden flex flex-col gap-[5px] p-1.5 rounded"
              aria-label="Menu"
            >
              <motion.span
                animate={{ rotate: mobileOpen ? 45 : 0, y: mobileOpen ? 9 : 0 }}
                transition={{ duration: 0.25 }}
                className="block w-5 h-px"
                style={{ background: "rgba(255,255,255,0.7)" }}
              />
              <motion.span
                animate={{ opacity: mobileOpen ? 0 : 1, scaleX: mobileOpen ? 0 : 1 }}
                transition={{ duration: 0.2 }}
                className="block w-5 h-px"
                style={{ background: "rgba(255,255,255,0.7)" }}
              />
              <motion.span
                animate={{ rotate: mobileOpen ? -45 : 0, y: mobileOpen ? -9 : 0 }}
                transition={{ duration: 0.25 }}
                className="block w-5 h-px"
                style={{ background: "rgba(255,255,255,0.7)" }}
              />
            </button>
          </div>
        </motion.div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, rotateX: -12, y: -20 }}
            animate={{ opacity: 1, rotateX: 0, y: 0 }}
            exit={{ opacity: 0, rotateX: -12, y: -20 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-[60px] left-0 w-full z-[99] flex flex-col px-6 py-6 gap-5 md:hidden"
            style={{
              background: "rgba(6,5,4,0.97)",
              backdropFilter: "blur(24px)",
              borderBottom: "1px solid rgba(255,167,38,0.1)",
              boxShadow: "0 20px 60px rgba(0,0,0,0.7)",
              transformOrigin: "top",
              perspective: 800,
            }}
          >
            {links.map((link, i) => (
              <motion.button
                key={link.href}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => handleNavLink(link.href)}
                className="font-mono text-sm text-white/60 hover:text-white transition-colors tracking-[0.2em] uppercase text-left"
              >
                {link.label}
              </motion.button>
            ))}
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 }}
              onClick={() => { setMobileOpen(false); openCart(); }}
              className="font-mono text-sm text-white/60 hover:text-white transition-colors tracking-[0.2em] uppercase text-left"
            >
              Cart [{cartCount}]
            </motion.button>
            <div className="h-px" style={{ background: "rgba(255,255,255,0.05)" }} />
            {user ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold"
                    style={{ background: "rgba(255,167,38,0.15)", color: "#FFA726", boxShadow: "0 0 12px rgba(255,167,38,0.2)" }}
                  >
                    {initials}
                  </div>
                  <div>
                    <p className="text-sm text-white font-medium">{user.name}</p>
                    <p className="font-mono text-[10px] text-white/30">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => { setMobileOpen(false); navigate("/orders"); }}
                  className="font-mono text-xs text-left tracking-widest uppercase text-white/50 hover:text-white transition-colors"
                >
                  ☕ Orders
                </button>
                <button
                  onClick={() => { setMobileOpen(false); handleLogout(); }}
                  className="font-mono text-xs text-left tracking-widest uppercase"
                  style={{ color: "rgba(248,113,113,0.6)" }}
                >
                  ↩ Sign out
                </button>
              </div>
            ) : (
              <div className="flex gap-4">
                <button
                  onClick={() => { setMobileOpen(false); navigate("/login"); }}
                  className="font-mono text-sm text-white/50 hover:text-white tracking-widest uppercase"
                >
                  Login
                </button>
                <button
                  onClick={() => { setMobileOpen(false); navigate("/register"); }}
                  className="font-mono text-sm tracking-widest uppercase"
                  style={{ color: "#FFA726" }}
                >
                  Join →
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
