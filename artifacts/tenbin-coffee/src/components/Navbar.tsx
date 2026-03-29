import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
    { label: "How It Works", href: "#services" },
    { label: "Coffee Finder", href: "#finder" },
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
        className={`fixed top-0 left-0 w-full px-6 md:px-14 py-5 flex justify-between items-center z-[100] transition-all duration-500 ${
          scrolled
            ? "bg-black/72 backdrop-blur-xl border-b border-white/5"
            : "bg-transparent"
        }`}
      >
        {/* Logo */}
        <a
          href="/"
          onClick={handleLogoClick}
          className="flex items-baseline gap-1.5 select-none group"
        >
          <span className="font-sans font-bold text-lg tracking-[0.16em] text-white group-hover:text-white/90 transition-colors">
            TENBIN
          </span>
          <span className="font-mono text-sm text-white/35 group-hover:text-white/60 transition-colors">coffee</span>
        </a>

        {/* Desktop nav */}
        <ul className="hidden md:flex gap-10 list-none">
          {links.map((link) => (
            <li key={link.href} className="relative group/link">
              <button
                onClick={() => handleNavLink(link.href)}
                className="text-sm font-medium transition-colors duration-300 tracking-wide"
                style={{ color: "rgba(255,255,255,0.5)" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "white"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.5)"; }}
              >
                {link.label}
              </button>
              <span className="absolute -bottom-1 left-0 w-0 h-px group-hover/link:w-full transition-all duration-300 bg-white/60" />
            </li>
          ))}
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-4">
          {/* Cart */}
          <motion.button
            onClick={openCart}
            whileTap={{ scale: 0.93 }}
            className="relative font-mono text-sm text-white/60 hover:text-white transition-colors duration-300 tracking-wider"
          >
            Cart
            <AnimatePresence>
              {cartCount > 0 ? (
                <motion.span
                  key="count"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="ml-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full font-mono text-[10px] font-bold"
                  style={{ background: "#FFA726", color: "#000" }}
                >
                  {cartCount}
                </motion.span>
              ) : (
                <span className="ml-1 font-mono text-xs text-white/40">[0]</span>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Auth */}
          {user ? (
            <div className="relative hidden md:block">
              <motion.button
                onClick={(e) => { e.stopPropagation(); setUserMenuOpen(!userMenuOpen); }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2.5 rounded-full pl-1 pr-3 py-1 transition-all duration-200"
                style={{
                  background: userMenuOpen ? "rgba(255,167,38,0.12)" : "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center font-mono text-xs font-bold flex-shrink-0"
                  style={{ background: "rgba(255,167,38,0.18)", color: "#FFA726", border: "1px solid rgba(255,167,38,0.3)" }}
                >
                  {initials}
                </div>
                <span className="font-mono text-xs text-white/70 truncate max-w-[100px]">{user.name.split(" ")[0]}</span>
                <motion.span
                  animate={{ rotate: userMenuOpen ? 180 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="font-mono text-[10px] text-white/30"
                >
                  ▾
                </motion.span>
              </motion.button>

              <AnimatePresence>
                {userMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-52 rounded-xl overflow-hidden"
                    style={{
                      background: "rgba(10,9,8,0.97)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      backdropFilter: "blur(20px)",
                      boxShadow: "0 20px 60px rgba(0,0,0,0.5)",
                    }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-4 py-3 border-b" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
                      <p className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,167,38,0.5)" }}>Signed in as</p>
                      <p className="text-sm text-white font-medium mt-0.5 truncate">{user.name}</p>
                      <p className="font-mono text-[11px] truncate" style={{ color: "rgba(255,255,255,0.35)" }}>{user.email}</p>
                    </div>
                    <div className="p-1.5 flex flex-col">
                      <button
                        onClick={() => { setUserMenuOpen(false); navigate("/orders"); }}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-xs text-white/60 hover:text-white hover:bg-white/5 transition-all duration-150 w-full text-left"
                      >
                        <span>☕</span> My Orders
                      </button>
                      <button
                        onClick={() => { setUserMenuOpen(false); handleNavLink("#finder"); }}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-xs text-white/60 hover:text-white hover:bg-white/5 transition-all duration-150 w-full text-left"
                      >
                        <span>◈</span> Coffee Finder
                      </button>
                      <div className="h-px my-1" style={{ background: "rgba(255,255,255,0.06)" }} />
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-xs text-left transition-all duration-150 w-full"
                        style={{ color: "rgba(248,113,113,0.7)" }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(248,113,113,0.06)"; (e.currentTarget as HTMLElement).style.color = "#F87171"; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = ""; (e.currentTarget as HTMLElement).style.color = "rgba(248,113,113,0.7)"; }}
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
              <button
                onClick={() => navigate("/login")}
                className="font-mono text-xs text-white/50 hover:text-white transition-colors duration-200 tracking-widest uppercase px-3 py-1.5 rounded"
                onMouseEnter={(e) => { (e.target as HTMLElement).style.background = "rgba(255,255,255,0.04)"; }}
                onMouseLeave={(e) => { (e.target as HTMLElement).style.background = ""; }}
              >
                Sign In
              </button>
              <motion.button
                onClick={() => navigate("/register")}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="font-mono text-xs font-semibold px-4 py-1.5 rounded transition-all duration-200"
                style={{ background: "rgba(255,167,38,0.12)", color: "#FFA726", border: "1px solid rgba(255,167,38,0.2)" }}
              >
                Join →
              </motion.button>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden flex flex-col gap-1.5 p-1"
            aria-label="Menu"
          >
            <motion.span animate={{ rotate: mobileOpen ? 45 : 0, y: mobileOpen ? 8 : 0 }} className="block w-5 h-px bg-white/70" />
            <motion.span animate={{ opacity: mobileOpen ? 0 : 1 }} className="block w-5 h-px bg-white/70" />
            <motion.span animate={{ rotate: mobileOpen ? -45 : 0, y: mobileOpen ? -8 : 0 }} className="block w-5 h-px bg-white/70" />
          </button>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="fixed top-[72px] left-0 w-full bg-black/95 backdrop-blur-xl border-b border-white/8 z-[99] flex flex-col px-6 py-6 gap-5 md:hidden"
          >
            {links.map((link) => (
              <button
                key={link.href}
                onClick={() => handleNavLink(link.href)}
                className="font-mono text-sm text-white/70 hover:text-white transition-colors tracking-widest uppercase text-left"
              >
                {link.label}
              </button>
            ))}
            <button
              onClick={() => { setMobileOpen(false); openCart(); }}
              className="font-mono text-sm text-white/70 hover:text-white transition-colors tracking-widest uppercase text-left"
            >
              Cart [{cartCount}]
            </button>
            <div className="h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
            {user ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold"
                    style={{ background: "rgba(255,167,38,0.18)", color: "#FFA726" }}
                  >
                    {initials}
                  </div>
                  <div>
                    <p className="text-sm text-white font-medium">{user.name}</p>
                    <p className="font-mono text-[10px] text-white/35">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => { setMobileOpen(false); navigate("/orders"); }}
                  className="font-mono text-xs text-left tracking-widest uppercase text-white/60 hover:text-white transition-colors"
                >
                  ☕ My Orders
                </button>
                <button
                  onClick={() => { setMobileOpen(false); handleLogout(); }}
                  className="font-mono text-xs text-left tracking-widest uppercase"
                  style={{ color: "rgba(248,113,113,0.7)" }}
                >
                  ↩ Sign out
                </button>
              </div>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={() => { setMobileOpen(false); navigate("/login"); }}
                  className="font-mono text-sm text-white/60 hover:text-white tracking-widest uppercase"
                >
                  Sign In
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
