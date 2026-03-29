import { useEffect, useState } from "react";
import { Cursor } from "@/components/Cursor";
import { Loader } from "@/components/Loader";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Services } from "@/components/Services";
import { Gallery } from "@/components/Gallery";
import { AIFinder } from "@/components/AIFinder";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { CheckoutModal } from "@/components/CheckoutModal";
import { FloatingCart } from "@/components/FloatingCart";

export default function Home() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.body.style.backgroundColor = "#0A0908";
    document.body.style.color = "white";
    return () => {
      document.body.style.backgroundColor = "";
      document.body.style.color = "";
    };
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-background text-foreground font-sans selection:bg-white/20 selection:text-white">
      {loading && <Loader onComplete={() => setLoading(false)} />}

      {/* Ambient glow orbs */}
      <div className="fixed top-[-25%] left-[-15%] w-[55vw] h-[55vw] rounded-full pointer-events-none z-0"
        style={{ background: "rgba(255,167,38,0.02)", filter: "blur(150px)" }} />
      <div className="fixed bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] rounded-full pointer-events-none z-0"
        style={{ background: "rgba(0,229,255,0.015)", filter: "blur(120px)" }} />
      <div className="fixed top-[40%] left-[50%] -translate-x-1/2 w-[30vw] h-[30vw] rounded-full pointer-events-none z-0"
        style={{ background: "rgba(255,255,255,0.01)", filter: "blur(100px)" }} />

      <Cursor />

      <main className="relative z-10 w-full overflow-hidden">
        <Navbar />
        <Hero />
        <Services />
        <Gallery />
        <AIFinder />
        <Footer />
      </main>

      <CartDrawer />
      <CheckoutModal />
      <FloatingCart />
    </div>
  );
}
