import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLocation } from "wouter";
import { useAuth } from "@/store/auth";

const LINES = [
  "> Generating secure hash...",
  "> Provisioning account...",
  "> Profile initialized. Welcome.",
];

export default function Register() {
  const { register, user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [termLines, setTermLines] = useState<string[]>([]);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    document.body.style.backgroundColor = "#0A0908";
    document.body.style.color = "white";
    return () => {
      document.body.style.backgroundColor = "";
      document.body.style.color = "";
    };
  }, []);

  useEffect(() => {
    if (!authLoading && user) navigate("/");
  }, [user, authLoading, navigate]);

  const inputStyle = {
    background: "rgba(255,255,255,0.04)",
    border: "1px solid rgba(255,255,255,0.09)",
    caretColor: "#FFA726",
  };

  const onFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.border = "1px solid rgba(255,167,38,0.35)";
    e.currentTarget.style.boxShadow = "0 0 0 3px rgba(255,167,38,0.06)";
  };
  const onBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.border = "1px solid rgba(255,255,255,0.09)";
    e.currentTarget.style.boxShadow = "none";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    setTermLines([]);

    try {
      await new Promise((r) => setTimeout(r, 300));
      setTermLines([LINES[0]]);
      await new Promise((r) => setTimeout(r, 500));
      setTermLines([LINES[0], LINES[1]]);

      await register(name, email, password);

      setTermLines([LINES[0], LINES[1], LINES[2]]);
      setSuccess(true);
      await new Promise((r) => setTimeout(r, 900));
      navigate("/");
    } catch (err: any) {
      setError(err.message || "Registration failed.");
      setTermLines([]);
    } finally {
      setLoading(false);
    }
  };

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : 3;
  const strengthColors = ["transparent", "#F87171", "#FFA726", "#4ADE80"];
  const strengthLabels = ["", "Weak", "Fair", "Strong"];

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden"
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
      {/* Glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(255,167,38,0.05) 0%, transparent 70%)" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[460px] relative z-10"
      >
        {/* Logo */}
        <button onClick={() => navigate("/")} className="flex items-baseline gap-1.5 mb-10">
          <span className="font-sans font-bold text-lg tracking-[0.16em] text-white">TENBIN</span>
          <span className="font-mono text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>_ai</span>
        </button>

        <div
          className="rounded-2xl p-8 relative overflow-hidden"
          style={{
            background: "rgba(255,255,255,0.028)",
            border: "1px solid rgba(255,255,255,0.07)",
            backdropFilter: "blur(24px)",
          }}
        >
          {/* Corner marks */}
          {["top-3 left-3 border-t border-l", "top-3 right-3 border-t border-r", "bottom-3 left-3 border-b border-l", "bottom-3 right-3 border-b border-r"].map((cls, i) => (
            <div key={i} className={`absolute w-4 h-4 ${cls}`} style={{ borderColor: "rgba(255,167,38,0.2)" }} />
          ))}

          <div className="mb-7">
            <span className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,167,38,0.5)" }}>
              {'>'} AUTH // NEW ACCOUNT
            </span>
            <h1 className="text-2xl font-medium text-white mt-2 tracking-tight">TENBIN Coffee</h1>
            <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.35)" }}>
              Create your account for exclusive roasts and order tracking.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.3)" }}>
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="Ada Lovelace"
                className="w-full px-4 py-3 rounded-lg font-mono text-sm text-white outline-none transition-all duration-200"
                style={inputStyle}
                onFocus={onFocus}
                onBlur={onBlur}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.3)" }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-lg font-mono text-sm text-white outline-none transition-all duration-200"
                style={inputStyle}
                onFocus={onFocus}
                onBlur={onBlur}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.3)" }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Min. 6 characters"
                className="w-full px-4 py-3 rounded-lg font-mono text-sm text-white outline-none transition-all duration-200"
                style={inputStyle}
                onFocus={onFocus}
                onBlur={onBlur}
              />
              {/* Strength bar */}
              {password.length > 0 && (
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex gap-1 flex-1">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="flex-1 h-0.5 rounded-full transition-all duration-300"
                        style={{ background: i <= strength ? strengthColors[strength] : "rgba(255,255,255,0.08)" }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[10px]" style={{ color: strengthColors[strength] }}>
                    {strengthLabels[strength]}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.3)" }}>
                Confirm Password
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-lg font-mono text-sm text-white outline-none transition-all duration-200"
                style={{
                  ...inputStyle,
                  border: confirm && password !== confirm
                    ? "1px solid rgba(248,113,113,0.4)"
                    : confirm && password === confirm
                    ? "1px solid rgba(74,222,128,0.3)"
                    : inputStyle.border,
                }}
                onFocus={onFocus}
                onBlur={onBlur}
              />
            </div>

            {/* Terminal */}
            <AnimatePresence>
              {termLines.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="rounded-lg px-4 py-3 overflow-hidden"
                  style={{ background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,167,38,0.12)" }}
                >
                  {termLines.map((line, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.12 }}
                      className="font-mono text-[11px] leading-relaxed"
                      style={{ color: i === termLines.length - 1 && success ? "#4ADE80" : "rgba(255,167,38,0.7)" }}
                    >
                      {line}
                    </motion.p>
                  ))}
                  {loading && !success && (
                    <motion.span
                      animate={{ opacity: [1, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity }}
                      className="font-mono text-[11px]"
                      style={{ color: "#FFA726" }}
                    >
                      ▊
                    </motion.span>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="font-mono text-xs px-3 py-2 rounded"
                  style={{ color: "#F87171", background: "rgba(248,113,113,0.08)", border: "1px solid rgba(248,113,113,0.2)" }}
                >
                  ✕ {error}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={loading}
              whileTap={{ scale: 0.97 }}
              className="w-full py-3.5 rounded-lg font-mono text-sm font-semibold transition-all duration-300 mt-1"
              style={{
                background: loading ? "rgba(255,255,255,0.06)" : "white",
                color: loading ? "rgba(255,255,255,0.3)" : "black",
              }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full"
                  />
                  Creating account...
                </span>
              ) : (
                "Create Account →"
              )}
            </motion.button>
          </form>
        </div>

        <p className="text-center font-mono text-xs mt-6" style={{ color: "rgba(255,255,255,0.25)" }}>
          Already have an account?{" "}
          <button
            onClick={() => navigate("/login")}
            className="transition-colors duration-200 bg-transparent border-0 p-0 cursor-pointer"
            style={{ color: "rgba(255,167,38,0.7)" }}
            onMouseEnter={(e) => { (e.target as HTMLElement).style.color = "#FFA726"; }}
            onMouseLeave={(e) => { (e.target as HTMLElement).style.color = "rgba(255,167,38,0.7)"; }}
          >
            Sign in
          </button>
        </p>
      </motion.div>
    </div>
  );
}
