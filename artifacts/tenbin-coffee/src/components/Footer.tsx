import { motion } from "framer-motion";

const links = {
  Shop: ["All Roasts", "Subscriptions", "Gift Cards", "Bundles"],
  Company: ["Our Story", "Our Process", "Sourcing", "Press"],
  Support: ["FAQ", "Shipping", "Returns", "Contact"],
};

export function Footer() {
  return (
    <footer className="w-full border-t border-white/8 mt-16 px-6 md:px-14 pt-16 pb-10">
      <div className="max-w-[1600px] mx-auto">

        {/* Top row */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-12 mb-16">
          {/* Brand */}
          <div className="col-span-2">
            <div className="flex items-baseline gap-1.5 mb-4">
              <span className="font-sans font-bold text-xl tracking-[0.16em] text-white">TENBIN</span>
              <span className="font-mono text-sm text-white/35">coffee</span>
            </div>
            <p className="text-white/40 text-sm leading-relaxed max-w-[260px]">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Precision-roasted specialty coffee sealed in a perfect 6×6×6 cube. Built for people who take coffee seriously.
            </p>
            <div className="flex gap-4 mt-6">
              {["Twitter", "Instagram", "GitHub"].map((s) => (
                <a
                  key={s}
                  href="#"
                  className="font-mono text-[10px] text-white/30 hover:text-white transition-colors tracking-widest uppercase"
                >
                  {s}
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(links).map(([section, items]) => (
            <div key={section}>
              <span className="font-mono text-[10px] text-white/30 tracking-widest uppercase mb-4 block">
                {section}
              </span>
              <ul className="flex flex-col gap-2.5">
                {items.map((item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-sm text-white/40 hover:text-white transition-colors duration-200"
                    >
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-white/8 pt-8">
          <p className="font-mono text-[11px] text-white/25 tracking-wider">
            © 2026 TENBIN Labs, Inc. · WebGL Powered · All rights reserved.
          </p>
          <div className="flex gap-6 flex-wrap justify-center">
            {["Privacy Policy", "Terms of Service", "Cookie Settings"].map((t) => (
              <a
                key={t}
                href="#"
                className="font-mono text-[10px] text-white/25 hover:text-white/60 transition-colors tracking-wide"
              >
                {t}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
