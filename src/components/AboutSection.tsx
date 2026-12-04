import { motion } from "framer-motion";
import { useTextReveal } from "@/hooks/useTextReveal";

const AboutSection = () => {
  const titleRef = useTextReveal(0.02);

  return (
<section id="about" className="py-16 sm:py-20 bg-secondary section-grey relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden aspect-[4/5] shadow-2xl border border-muted">
              <img
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80"
                alt="Modern Office"
                className="w-full h-full object-cover desaturate-[0.3]"
              />
            </div>
          </motion.div>

          <div className="relative">
            <div>
              <span className="text-[10px] font-bold text-primary tracking-[0.5em] uppercase border-l-2 border-primary/30 pl-6 block mb-6">
                About Pro Realtors
              </span>
              <h2
                className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground mb-10 leading-tight tracking-tight uppercase"
              >
                Defining <span className="text-primary italic">Professionalism</span>
              </h2>
              <div className="space-y-6">
                {[
                  "Founded with a singular vision to navigate the complexities of real estate with absolute clarity and trust.",
                  "We believe that property is not just about transactions, but about building lasting relationships and providing exceptional value through market expertise.",
                  "Our team of dedicated professionals ensures that every client receives a perfectly aligned experience, from initial consultation to final acquisition."
                ].map((text, i) => (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.15, duration: 0.7 }}
                    className="text-foreground/50 font-medium leading-relaxed text-lg"
                  >
                    {text}
                  </motion.p>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-8 mt-16 pt-16 border-t border-muted">
                {[
                  { label: "Properties", value: "250+" },
                  { label: "Agents", value: "15+" },
                  { label: "Experience", value: "10y" }
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                  >
                    <p className="text-2xl font-bold text-foreground mb-1">{stat.value}</p>
                    <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest">{stat.label}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
