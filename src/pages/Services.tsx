import { motion } from "framer-motion";
import { useTextReveal } from "@/hooks/useTextReveal";
import { Home, TrendingUp, BarChart3, Settings, CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import SEOHead from "@/components/SEOHead";

const services = [
  {
    icon: Home,
    title: "Residential & Commercial Sales and Leasing",
    description:
      "Expertly matching buyers, sellers, tenants, and landlords across Sri Lanka's most sought-after locations.",
    details: [
      "Comprehensive property marketing",
      "Professional photography and virtual tours",
      "Negotiation and deal structuring",
      "Legal documentation support",
    ],
    num: "01",
  },
  {
    icon: BarChart3,
    title: "Property Valuation & Market Analysis",
    description:
      "Providing accurate property assessments and valuable market insights to help you make informed decisions.",
    details: [
      "Certified property valuations",
      "Comparative market analysis",
      "Investment potential assessment",
      "Area-specific market reports",
    ],
    num: "02",
  },
  {
    icon: TrendingUp,
    title: "Investment Advisory",
    description:
      "Offering strategic guidance to optimize your real estate investments and maximize returns.",
    details: [
      "Portfolio diversification strategies",
      "ROI projections and analysis",
      "Market trend identification",
      "Risk assessment and mitigation",
    ],
    num: "03",
  },
  {
    icon: Settings,
    title: "Property Management",
    description:
      "Efficiently managing rental properties on behalf of landlords, ensuring maximum occupancy and tenant satisfaction.",
    details: [
      "Tenant screening and placement",
      "Rent collection and reporting",
      "Maintenance coordination",
      "Legal compliance management",
    ],
    num: "04",
  },
];

const Services = () => {

  return (
    <PageLayout>
      <SEOHead
        title="Real Estate Services | Pro Realtors Sri Lanka"
        description="Sales, leasing, valuation, investment advisory and property management services for residential and commercial properties across Colombo."
        canonical="/services"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Service",
          serviceType: "Real Estate Services",
          provider: {
            "@type": "RealEstateAgent",
            name: "Pro Realtors",
            url: "https://prorealtors.lk",
          },
          areaServed: { "@type": "City", name: "Colombo" },
          description:
            "Sales, leasing, valuation, investment advisory and property management for residential and commercial properties.",
        }}
      />
      {/* Hero Banner */}
      <section className="relative pt-24 pb-12 bg-secondary section-grey overflow-hidden">
        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] font-bold text-primary tracking-[0.5em] uppercase border-l-2 border-primary/30 pl-6 inline-block mb-6"
          >
            What We Do
          </motion.span>
          <h1
            className="text-5xl sm:text-6xl lg:text-7xl font-bold text-foreground tracking-tight leading-tight uppercase"
          >
            Our Services
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-foreground/50 mt-8 max-w-2xl mx-auto text-lg font-medium leading-relaxed"
          >
            A team of highly skilled property professionals providing a balanced and trustworthy approach to your real estate needs.
          </motion.p>
        </div>
      </section>

      {/* Services Cards Overview */}
      <section className="relative py-16 bg-background noise-bg overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
            {services.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                className="group relative bg-card p-8 rounded-2xl border border-muted overflow-hidden card-glow cursor-default"
              >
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

      {/* Services Detail */}
      <section className="relative py-20 bg-card overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="space-y-12">
            {services.map((s, i) => (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                className="bg-white rounded-xl p-8 lg:p-14 border border-muted shadow-sm grid lg:grid-cols-2 gap-12 items-center"
              >
                <div>
                  <div className="w-14 h-14 rounded-lg bg-secondary flex items-center justify-center mb-8">
                    <s.icon size={24} className="text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-6 uppercase tracking-tight">{s.title}</h3>
                  <p className="text-foreground/50 font-medium leading-relaxed text-lg mb-8">{s.description}</p>
                </div>
                <div className="bg-secondary/50 p-8 rounded-xl border border-muted/50">
                  <ul className="space-y-4">
                    {s.details.map((d) => (
                      <li key={d} className="flex items-center gap-4 text-foreground/60 font-medium">
                        <CheckCircle size={18} className="text-primary" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CEO Quote */}
      <section className="relative py-24 bg-white overflow-hidden">
        <div className="container mx-auto px-6 relative z-10 max-w-4xl text-center">
          <span className="text-primary text-6xl font-serif italic leading-none block mb-6">“</span>
          <motion.blockquote
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-2xl sm:text-3xl lg:text-4xl font-bold text-foreground leading-snug tracking-tight italic"
          >
            We believe every property transaction should be a journey of trust, transparency, and mutual success.
          </motion.blockquote>
          <div className="mt-10 flex flex-col items-center gap-2">
            <div className="w-16 h-[2px] bg-primary mb-2" />
            <p className="text-sm font-bold text-foreground uppercase tracking-[0.3em]">Asid Nawaz</p>
            <p className="text-[10px] font-bold text-primary uppercase tracking-[0.5em]">CEO, Pro Realtors</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 bg-secondary section-grey overflow-hidden">
        <div className="container mx-auto px-6 relative z-10 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-6 uppercase tracking-tight">
            Ready to <span className="text-primary italic">Begin?</span>
          </h2>
          <p className="text-foreground/50 max-w-xl mx-auto mb-12 text-lg font-medium">
            Connect with our professional team today and let us simplify your property journey.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-4 bg-primary hover:bg-primary/90 text-white px-10 py-4 rounded-lg font-bold uppercase tracking-widest transition-all duration-300"
          >
            Contact Us
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </PageLayout>
  );
};

export default Services;
