import { useRef } from "react";
import { motion } from "framer-motion";
import { Home, TrendingUp, BarChart3, Settings } from "lucide-react";
import { useTextReveal } from "@/hooks/useTextReveal";

const services = [
  {
    icon: Home,
    title: "Residential & Commercial Sales and Leasing",
    description:
      "Expertly matching buyers, sellers, tenants, and landlords across Sri Lanka's most sought-after locations.",
    num: "01",
  },
  {
    icon: BarChart3,
    title: "Property Valuation & Market Analysis",
    description:
      "Providing accurate property assessments and valuable market insights to help you make informed decisions.",
    num: "02",
  },
  {
    icon: TrendingUp,
    title: "Investment Advisory",
    description:
      "Offering strategic guidance to optimize your real estate investments and maximize returns.",
    num: "03",
  },
  {
    icon: Settings,
    title: "Property Management",
    description:
      "Efficiently managing rental properties on behalf of landlords, ensuring maximum occupancy and tenant satisfaction.",
    num: "04",
  },
];

const ServicesSection = () => {
  const titleRef = useTextReveal(0.025);

  return (
    <section id="services" className="relative py-16 sm:py-20 lg:py-24 noise-bg overflow-hidden">

      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
          <div className="max-w-2xl">
            <span className="text-[10px] font-bold text-primary tracking-[0.5em] uppercase border-l-2 border-primary/30 pl-6 block mb-6">
              Core Services
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground leading-tight tracking-tight uppercase">
              Professional Real Estate <br/>Solutions.
            </h2>
          </div>
          <p className="max-w-md text-foreground/50 font-medium text-lg leading-relaxed pb-2">
            Providing a balanced and trustworthy approach to all your property needs.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className="group relative bg-white p-8 rounded-2xl border border-muted overflow-hidden card-glow cursor-default"
            >
              {/* Watermark number */}
              <span
                className="absolute -top-2 -right-2 text-8xl font-extrabold pointer-events-none select-none"
                style={{
                  background: "linear-gradient(135deg, rgba(232,160,0,0.10), rgba(200,130,10,0.06))",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                {s.num}
              </span>
              {/* Gold accent top border on hover */}
              <div
                className="absolute top-0 left-0 right-0 h-[3px] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500"
                style={{ background: "linear-gradient(90deg, #f5c518, #e8a000)" }}
              />
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-7 transition-all duration-300 group-hover:scale-110"
                style={{
                  background: "linear-gradient(135deg, #fef3c7, #fde68a)",
                  boxShadow: "0 6px 20px rgba(232,160,0,0.25)",
                }}
              >
                <s.icon size={24} style={{ color: "#c8820a" }} />
              </div>
              <h3 className="text-base font-bold text-foreground mb-3 uppercase tracking-tight leading-snug group-hover:text-amber-700 transition-colors">{s.title}</h3>
              <p className="text-sm text-muted-foreground font-medium leading-relaxed">{s.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
