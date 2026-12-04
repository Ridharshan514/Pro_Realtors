import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const stats = [
  { value: 500, suffix: "+", label: "Active Listings" },
  { value: 100, suffix: "+", label: "Properties Sold" },
  { value: 1500, suffix: "+", label: "Happy Clients" },
  { value: 40, suffix: "+", label: "Cities Covered" },
];

const StatsStrip = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      const counters = containerRef.current!.querySelectorAll("[data-counter]");
      counters.forEach((el) => {
        const target = parseInt(el.getAttribute("data-counter") || "0", 10);
        const suffix = el.getAttribute("data-suffix") || "";
        const obj = { val: 0 };
        gsap.to(obj, {
          val: target,
          duration: 2.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            toggleActions: "play none none none",
          },
          onUpdate: () => {
            (el as HTMLElement).textContent = Math.floor(obj.val) + suffix;
          },
        });
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative py-16 sm:py-24 overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0d1117 0%, #1a1f2e 50%, #0d1117 100%)" }}
    >
      {/* Gold shimmer lines */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.5 }}
        className="absolute top-0 left-[5%] right-[5%] h-[1px] origin-left"
        style={{ background: "linear-gradient(90deg, transparent, rgba(245,197,24,0.5), transparent)" }}
      />

      {/* Ambient glow blobs */}
      <div
        className="absolute top-0 left-1/4 w-96 h-64 pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(232,160,0,0.08) 0%, transparent 70%)" }}
      />
      <div
        className="absolute bottom-0 right-1/4 w-80 h-48 pointer-events-none"
        style={{ background: "radial-gradient(ellipse, rgba(232,160,0,0.06) 0%, transparent 70%)" }}
      />

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-12">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.8 }}
              className="text-center group"
            >
              <p
                data-counter={s.value}
                data-suffix={s.suffix}
                className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tighter group-hover:scale-110 transition-transform duration-500 inline-block"
                style={{
                  background: "linear-gradient(135deg, #ffd65e 0%, #e8a000 50%, #c8820a 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  filter: "drop-shadow(0 0 20px rgba(232,160,0,0.3))",
                }}
              >
                0{s.suffix}
              </p>
              <p className="text-[10px] sm:text-xs font-bold mt-4 tracking-[0.4em] uppercase" style={{ color: "rgba(255,255,255,0.5)" }}>{s.label}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Gold shimmer line bottom */}
      <motion.div
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.5, delay: 0.2 }}
        className="absolute bottom-0 left-[5%] right-[5%] h-[1px] origin-right"
        style={{ background: "linear-gradient(90deg, transparent, rgba(245,197,24,0.5), transparent)" }}
      />
    </section>
  );
};

export default StatsStrip;
