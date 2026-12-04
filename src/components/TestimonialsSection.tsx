import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { useTextReveal } from "@/hooks/useTextReveal";

const testimonials = [
  {
    name: "Chamani Dodamgoda",
    text: "In a short period, the company did an amazing job in arranging us a rental house. They were excellent negotiators and got us a great place for a good price. Would highly recommend Pro Realtors.",
    title: "They were excellent negotiators",
  },
  {
    name: "Tharaka Mudalige",
    text: "I'm incredibly pleased with the service I received from Pro Realtors for my property sale. Their team was fantastic every step of the way. Specially impressed by the efficient and professional approach for a seamless transition.",
    title: "Efficient and professional",
  },
];

const TestimonialsSection = () => {
  const titleRef = useTextReveal(0.025);

  return (
    <section id="testimonials" className="py-16 sm:py-20 bg-white relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
          <div className="max-w-2xl">
            <span className="text-[10px] font-bold text-primary tracking-[0.5em] uppercase border-l-2 border-primary/30 pl-6 block mb-6">
              Testimonials
            </span>
            <h2 className="text-4xl sm:text-5xl font-bold text-foreground leading-tight tracking-tight uppercase">
              Client <span className="text-primary italic">Voices.</span>
            </h2>
          </div>
          <p className="max-w-md text-foreground/50 font-medium text-lg leading-relaxed pb-2">
            What our valued partners have to say about our professional services.
          </p>
        </div>

        <div className="flex overflow-x-auto pb-6 snap-x snap-mandatory md:grid md:grid-cols-2 gap-6 md:gap-8 lg:gap-12 hide-scrollbar -mx-6 px-6 md:mx-0 md:px-0">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className="shrink-0 w-[85vw] md:w-auto snap-center group relative p-8 md:p-10 rounded-2xl border border-muted overflow-hidden card-glow"
              style={{ background: "linear-gradient(135deg, #fffdf7 0%, #fff8e8 50%, #fffdf7 100%)" }}
            >
              {/* Gold accent top border on hover */}
              <div
                className="absolute top-0 left-0 right-0 h-[3px] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500"
                style={{ background: "linear-gradient(90deg, #f5c518, #e8a000)" }}
              />
              <Quote style={{ color: "rgba(232,160,0,0.12)" }} className="absolute top-6 right-6" size={64} />
              
              <div className="flex gap-1 mb-6">
                {[...Array(5)].map((_, j) => (
                  <Star key={j} size={15} style={{ color: "#e8a000", fill: "#e8a000" }} />
                ))}
              </div>
              
              <h3 className="text-lg font-bold text-foreground mb-3 uppercase tracking-tight leading-snug">"{t.title}"</h3>
              <p className="text-foreground/65 leading-relaxed mb-8 text-base font-medium">"{t.text}"</p>
              
              <div className="flex items-center gap-4">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-base"
                  style={{ background: "linear-gradient(135deg, #f5c518, #c8820a)", boxShadow: "0 4px 14px rgba(232,160,0,0.35)" }}
                >
                  {t.name[0]}
                </div>
                <div>
                  <p className="font-bold text-foreground uppercase tracking-tight text-sm">{t.name}</p>
                  <p className="text-[10px] font-bold uppercase tracking-widest mt-0.5" style={{ color: "#e8a000" }}>Client Partner</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
