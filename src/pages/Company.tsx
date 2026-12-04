import { motion } from "framer-motion";
import { Target, Eye, Users, Award, Home, TrendingUp, BarChart3, Settings, CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import PageLayout from "@/components/PageLayout";
import SEOHead from "@/components/SEOHead";

const values = [
  {
    icon: Target,
    title: "Our Mission",
    description:
      "To deliver exceptional real estate services that exceed expectations, creating lasting value for our clients through integrity, expertise, and innovation.",
  },
  {
    icon: Eye,
    title: "Our Vision",
    description:
      "To be Sri Lanka's most trusted and respected real estate company, setting the benchmark for professionalism and client satisfaction in the industry.",
  },
  {
    icon: Users,
    title: "Our Team",
    description:
      "A team of highly skilled property professionals who combine in-depth market knowledge with a passion for delivering exceptional, personalized service.",
  },
  {
    icon: Award,
    title: "Our Promise",
    description:
      "We are committed to simplifying the real estate process while maximizing value — ensuring every transaction is seamless, transparent, and rewarding.",
  },
];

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

const Company = () => {
  return (
    <PageLayout>
      <SEOHead
        title="About Pro Realtors | Sri Lanka's Trusted Property Professionals"
        description="Learn about Pro Realtors — Sri Lanka's trusted real estate company offering sales, rentals, valuations, investment advisory and property management in Colombo."
        canonical="/company"
      />
      {/* Hero Banner */}
      <section className="relative pt-24 pb-12 bg-[#fafafc] border-b border-muted overflow-hidden">
        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[10px] font-bold text-primary tracking-[0.5em] uppercase mb-6 inline-block"
          >
            Corporate Profile
          </motion.span>
          <h1
            className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground tracking-tight leading-tight uppercase mb-6"
          >
            About <span className="text-primary italic">&</span> Services
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-foreground/50 max-w-2xl mx-auto text-lg font-medium leading-relaxed"
          >
            A comprehensive overview of our heritage, values, and the professional real estate solutions we deliver in Sri Lanka.
          </motion.p>
        </div>
      </section>

      {/* ── SECTION 1: ABOUT US ── */}
      <div id="about-us" className="scroll-mt-24">
        {/* Section Header */}
        <div className="bg-[#fafafc] py-12 border-b border-muted/50">
          <div className="container mx-auto px-6">
            <h2 className="text-3xl font-black uppercase tracking-[0.3em] text-foreground flex items-center gap-6">
              <span className="w-16 h-[2px] bg-primary block" />
              About Us
            </h2>
          </div>
        </div>

        {/* Story Section */}
        <section className="relative py-20 bg-white overflow-hidden">
          <div className="container mx-auto px-6 relative z-10">
            <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
              >
                <div>
                  <span className="text-[10px] font-bold text-primary tracking-[0.5em] uppercase border-l-2 border-primary/30 pl-6 block mb-6">
                    Our Story
                  </span>
                  <h2 className="text-4xl font-bold text-foreground mt-4 mb-10 tracking-tight leading-tight uppercase">
                    Our <span className="text-primary italic">Identity</span> & Legacy
                  </h2>
                  <div className="space-y-8">
                    {[
                      "PRO Realtors is at the forefront of Sri Lanka’s real estate landscape. With a proven track record of excellence, we offer a comprehensive range of professional services to meet the diverse needs of our clients.",
                      "Our team of highly skilled property professionals combines in-depth market knowledge with a passion for delivering exceptional service. We understand that real estate transactions can be complex, and we are committed to simplifying the process while maximizing value for our stakeholders.",
                      "Whether you are a discerning homeowner, a savvy investor, or a business seeking prime commercial space, PRO Realtors is your trusted partner. We specialize in Residential and Commercial Sales, Valuation, Investment Advisory, and Property Management."
                    ].map((text, i) => (
                      <motion.p
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + i * 0.1, duration: 0.6 }}
                        className="text-foreground/60 font-medium leading-relaxed text-lg"
                      >
                        {text}
                      </motion.p>
                    ))}
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="grid grid-cols-2 gap-6"
              >
                {[
                  { label: "Seasoned", value: "Expertise" },
                  { label: "Specialists", value: "25+" },
                  { label: "Listings", value: "500+" },
                  { label: "Trust Rate", value: "99%" },
                ].map((s, i) => (
                  <motion.div
                    key={s.label}
                    className="bg-secondary rounded-xl p-10 text-center border border-muted"
                  >
                    <p className="text-4xl font-bold text-primary mb-2 tracking-tight">{s.value}</p>
                    <p className="text-[10px] font-bold text-foreground/40 tracking-widest uppercase">{s.label}</p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* CEO Message Section [NEW] */}
        <section className="relative py-24 bg-[#0d1117] overflow-hidden">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[150px] pointer-events-none" />
          
          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-4xl mx-auto">
              <span className="text-[10px] font-bold text-primary tracking-[0.5em] uppercase border-l-2 border-primary/30 pl-6 block mb-10">
                Executive Leadership
              </span>
              <h2 className="text-4xl font-bold text-white mb-16 tracking-tight uppercase">
                CEO’s <span className="text-primary italic">Message</span>
              </h2>

              <div className="grid lg:grid-cols-1 gap-12 text-white/70">
                <div className="space-y-8 text-xl font-medium leading-[1.8] italic font-serif">
                  <p>
                    "Pro Realtors is proud to be a trusted name in Sri Lanka's real estate landscape, bringing seasoned expertise and a client-first philosophy to every transaction. We are committed to delivering exceptional real estate solutions tailored to the unique needs of our clients."
                  </p>
                  <p>
                    "Our team comprises a passionate group of professionals who blend youthful energy with seasoned market knowledge. This dynamic combination allows us to approach Real Estate with a fresh perspective, while leveraging the wisdom and experience of industry veterans."
                  </p>
                  <p>
                    "We believe in the power of a professional and client-centric approach. Whether you are a discerning buyer seeking your dream home, a savvy investor looking for lucrative opportunities, or a property owner in need of expert management, Pro Realtors is your trusted partner."
                  </p>
                </div>
                
                <div className="pt-12 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div>
                    <h3 className="text-2xl font-black text-white uppercase tracking-tight mb-1">Asir Nawaz</h3>
                    <p className="text-primary font-bold uppercase tracking-[0.3em] text-[10px]">Chief Executive Officer of Pro Realtors</p>
                  </div>
                  <div className="flex gap-4">
                    <p className="text-white/20 uppercase tracking-widest text-[10px] font-bold">Pro Realtors</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="relative py-20 bg-secondary section-grey overflow-hidden border-y border-muted/50">
          <div className="container mx-auto px-6 relative z-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
              <div className="max-w-2xl">
                <span className="text-[10px] font-bold text-primary tracking-[0.5em] uppercase border-l-2 border-primary/30 pl-6 block mb-6">
                  What Drives Us
                </span>
                <h2 className="text-4xl font-bold text-foreground tracking-tight uppercase">
                  Our <span className="text-primary italic">Values</span>
                </h2>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((v, i) => (
                <motion.div
                  key={v.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1, duration: 0.6 }}
                  className="bg-white rounded-xl p-10 border border-muted shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="w-14 h-14 rounded-lg bg-secondary flex items-center justify-center mb-8">
                    <v.icon size={24} className="text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-4 uppercase tracking-tight">{v.title}</h3>
                  <p className="text-sm text-foreground/50 font-medium leading-relaxed">{v.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ── SECTION 2: OUR SERVICES ── */}
      <div id="services" className="scroll-mt-24">
        {/* Section Header */}
        <div className="bg-[#fafafc] py-12 border-b border-muted/50">
          <div className="container mx-auto px-6">
            <h2 className="text-3xl font-black uppercase tracking-[0.3em] text-foreground flex items-center gap-6">
              <span className="w-16 h-[2px] bg-primary block" />
              Our Services
            </h2>
          </div>
        </div>

        {/* Services Cards Overview */}
        <section className="relative py-16 bg-background noise-bg overflow-hidden">
          <div className="container mx-auto px-6 relative z-10">
            <div className="max-w-2xl mb-16">
              <span className="text-[10px] font-bold text-primary tracking-[0.5em] uppercase border-l-2 border-primary/30 pl-6 block mb-6">
                Our Expertise
              </span>
              <h2 className="text-4xl font-bold text-foreground tracking-tight uppercase">
                Comprehensive <span className="text-primary italic">Solutions</span>
              </h2>
            </div>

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
      </div>

      {/* CTA */}
      <section className="relative py-20 bg-white border-t border-muted overflow-hidden">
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

export default Company;
