import { motion } from "framer-motion";
import { useTextReveal } from "@/hooks/useTextReveal";
import { Target, Eye, Users, Award } from "lucide-react";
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

const About = () => {

  return (
    <PageLayout>
      <SEOHead
        title="About Pro Realtors | Sri Lanka's Property Professionals"
        description="Learn about Pro Realtors — Sri Lanka's trusted real estate team delivering integrity, expertise and personalised service across Colombo."
        canonical="/company"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Pro Realtors",
          url: "https://prorealtors.lk",
          logo: "https://prorealtors.lk/logo.png",
          description:
            "Sri Lanka's trusted real estate professionals offering sales, rentals, valuations and property management across Colombo.",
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
            Who We Are
          </motion.span>
          <h1
            className="text-5xl sm:text-6xl lg:text-7xl font-bold text-foreground tracking-tight leading-tight uppercase"
          >
            About Pro Realtors
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-foreground/50 mt-8 max-w-2xl mx-auto text-lg font-medium leading-relaxed"
          >
            Defining excellence in real estate through perfect alignment, professional expertise, and absolute trust.
          </motion.p>
        </div>
      </section>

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
                  At the Forefront of <span className="text-primary italic">Sri Lanka's</span> Real Estate
                </h2>
                <div className="space-y-6">
                  {[
                    "Pro Realtors was founded with a mission to simplify the property journey through absolute professionalism and dedication.",
                    "Our team combines in-depth market knowledge with a commitment to transparency, ensuring every client feels perfectly aligned and supported.",
                    "Whether you are acquiring your first home or building a commercial portfolio, we provide the balanced expertise required for success."
                  ].map((text, i) => (
                    <motion.p
                      key={i}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3 + i * 0.1, duration: 0.6 }}
                      className="text-foreground/50 font-medium leading-relaxed text-lg"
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
                { label: "Experience", value: "15y" },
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

      {/* Values */}
      <section className="relative py-20 bg-secondary section-grey overflow-hidden">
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
    </PageLayout>
  );
};

export default About;
