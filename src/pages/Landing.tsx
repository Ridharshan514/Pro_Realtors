import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search, MapPin, ArrowRight, ShieldCheck, Award, Globe2, Clock,
  Bed, Bath, Maximize2, Phone, Mail, ChevronDown, Menu, X,
  Facebook, Instagram, Linkedin, Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useProperties } from "@/hooks/useProperties";
import SEOHead from "@/components/SEOHead";
import heroHouse from "@/assets/hero-house-3d.png.asset.json";

/* ---------- data ---------- */
const colomboDistricts = [
  "Colombo 01 - Fort", "Colombo 02 - Slave Island", "Colombo 03 - Kollupitiya",
  "Colombo 04 - Bambalapitiya", "Colombo 05 - Havelock Town", "Colombo 06 - Wellawatte",
  "Colombo 07 - Cinnamon Gardens", "Colombo 08 - Borella", "Colombo 09 - Dematagoda",
  "Colombo 10 - Maradana", "Colombo 11 - Pettah", "Colombo 12 - Hulftsdorp",
  "Colombo 13 - Kotahena", "Colombo 14 - Grandpass", "Colombo 15 - Mutwal",
  "Nugegoda", "Rajagiriya", "Battaramulla", "Pelawatta", "Dehiwala", "Mount Lavinia", "Kesbewa",
];

const navLinks = [
  { href: "#listings", label: "Listings" },
  { href: "#why", label: "Why Us" },
  { href: "#how", label: "Process" },
  { href: "#testimonials", label: "Clients" },
  { href: "#faq", label: "FAQ" },
];

const features = [
  { icon: ShieldCheck, title: "Verified Listings", desc: "Every property is personally inspected and legally vetted before going live." },
  { icon: Award, title: "Senior Agents", desc: "15+ years of combined Colombo market expertise on every transaction." },
  { icon: Globe2, title: "All 18 Districts", desc: "Deep local knowledge across every Colombo district and key suburb." },
  { icon: Clock, title: "Fast Closings", desc: "Streamlined paperwork and trusted legal partners shorten time to deal." },
];

const steps = [
  { n: "01", title: "Tell us what you need", desc: "Share your budget, district and property type — we listen first." },
  { n: "02", title: "We curate a shortlist", desc: "Receive a handpicked selection of verified properties, never spam." },
  { n: "03", title: "Close with confidence", desc: "Our team handles negotiation, legal checks and paperwork to close." },
];

const testimonials = [
  { name: "Nimal Perera", role: "Bought in Colombo 05",
    quote: "Pro Realtors found us our home in three weeks. Professional, honest, zero pressure." },
  { name: "Saman Fernando", role: "Sold in Rajagiriya",
    quote: "Sold above asking in 6 weeks. Their buyer network is unmatched in Colombo." },
  { name: "Anushka Silva", role: "Rented in Colombo 03",
    quote: "Smooth, transparent, and the lease was finalised in days. Truly first-class service." },
];

const faqs = [
  { q: "What areas do you cover?", a: "All 18 Colombo districts plus key suburbs including Nugegoda, Rajagiriya, Battaramulla, Pelawatta, Dehiwala, Mount Lavinia and Kesbewa." },
  { q: "Are your listings verified?", a: "Yes — every listing is personally inspected and we verify title deeds and legal documents before showing the property." },
  { q: "How is your commission structured?", a: "Competitive and transparent. We discuss fees upfront — no hidden charges. Contact us for a personalised quote." },
  { q: "Do you handle legal paperwork?", a: "We work with trusted legal partners to manage title searches, sale agreements and registration on your behalf." },
  { q: "Can foreigners buy property in Sri Lanka?", a: "Foreigners can lease property and buy apartments above the 4th floor under current regulations. We guide you through every option." },
];

/* ---------- helpers ---------- */
const leadSchema = z.object({
  name: z.string().trim().min(2, "Name too short").max(100),
  phone: z.string().trim().regex(/^\+94\s?\d{9}$/, "Use format +94 7XXXXXXXX"),
  email: z.string().trim().email("Invalid email").max(255),
  intent: z.enum(["Buy", "Sell", "Rent"]),
  district: z.string().min(1, "Select a district"),
  notes: z.string().max(1000).optional(),
});

const formatLKR = (n: number) => `Rs. ${Number(n).toLocaleString("en-LK")}`;

/* ---------- shared atoms ---------- */
const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <div className="inline-flex items-center gap-2.5 mb-5">
    <span className="w-8 h-px bg-[#c9a44c]" />
    <span className="text-[11px] uppercase tracking-[0.35em] text-[#c9a44c] font-semibold">{children}</span>
  </div>
);

const SectionHeading = ({ eyebrow, title, sub, center = false }:
  { eyebrow: string; title: string; sub?: string; center?: boolean }) => (
  <div className={`max-w-2xl mb-14 ${center ? "mx-auto text-center" : ""}`}>
    <Eyebrow>{eyebrow}</Eyebrow>
    <h2 className="text-[2rem] sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.1] tracking-tight text-white">
      {title}
    </h2>
    {sub && <p className="mt-5 text-white/55 text-base leading-relaxed">{sub}</p>}
  </div>
);

/* ---------- page ---------- */
const Landing = () => {
  const navigate = useNavigate();
  const { data: properties } = useProperties();
  const [tab, setTab] = useState<"Buy" | "Rent" | "Sell">("Buy");
  const [searchDistrict, setSearchDistrict] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [form, setForm] = useState({
    name: "", phone: "+94 ", email: "",
    intent: "Buy" as "Buy" | "Sell" | "Rent",
    district: "", notes: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const featured = useMemo(() => {
    if (!properties) return [];
    const f = properties.filter((p) => p.is_featured && !p.is_sold);
    return (f.length ? f : properties.filter((p) => !p.is_sold)).slice(0, 6);
  }, [properties]);

  /* hero showcase + live stats from real DB */
  const heroProperty = featured[0];

  const { liveActive, liveStats } = useMemo(() => {
    const list = properties ?? [];
    const active = list.filter((p) => !p.is_sold).length;
    const sold = list.filter((p) => p.is_sold).length;
    const districts = new Set(
      list.map((p) => (p.location || "").split(",")[0].trim()).filter(Boolean),
    ).size;
    return {
      liveActive: active,
      liveStats: [
        { k: active ? `${active}+` : "—", v: "Active Listings" },
        { k: districts ? `${districts}` : "18", v: "Areas Covered" },
        { k: sold ? `${sold}+` : "—", v: "Properties Sold" },
      ],
    };
  }, [properties]);

  const handleSearch = () => {
    if (tab === "Sell") {
      setForm((f) => ({ ...f, intent: "Sell" }));
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const params = new URLSearchParams();
    if (searchDistrict) params.set("search", searchDistrict);
    params.set("status", tab === "Buy" ? "For Sale" : "For Rent");
    navigate(`/properties?${params.toString()}`);
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = leadSchema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setSubmitting(true);
    const message = `[Landing Lead] Intent: ${form.intent} | District: ${form.district}${form.notes ? ` | Notes: ${form.notes}` : ""}`;
    const { error } = await supabase.from("contact_inquiries").insert({
      name: form.name, email: form.email, phone: form.phone, message,
    });
    setSubmitting(false);
    if (error) { toast.error("Could not send. Please try again."); return; }
    toast.success("Thank you — we'll be in touch within 24 hours.");
    setForm({ name: "", phone: "+94 ", email: "", intent: "Buy", district: "", notes: "" });
  };

  return (
    <div className="min-h-screen bg-[#0a1128] text-white font-['Space_Grotesk',sans-serif] antialiased selection:bg-[#c9a44c]/30">
      <SEOHead
        title="Pro Realtors | Buy, Sell & Rent Property in Colombo, Sri Lanka"
        description="Pro Realtors — verified houses, apartments, land and commercial properties across all 18 Colombo districts. Sri Lanka's trusted real estate partner."
        canonical="/landing"
      />

      {/* ============ NAV ============ */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-[#0a1128]/85 backdrop-blur-xl border-b border-white/[0.06]" : "bg-transparent"
      }`}>
        <div className="container mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
          <Link to="/landing" className="flex items-center">
            <img src="/logo.png" alt="Pro Realtors" className="h-12 lg:h-14 w-auto object-contain" />
          </Link>
          <div className="hidden lg:flex items-center gap-10">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href}
                className="text-[13px] text-white/65 hover:text-white transition-colors font-medium tracking-wide">
                {l.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <a href="tel:+94000000000" className="hidden md:flex items-center gap-2 text-[13px] text-white/70 hover:text-white transition-colors">
              <Phone size={14} /> +94 XX XXX XXXX
            </a>
            <Button asChild
              className="hidden sm:inline-flex bg-[#c9a44c] hover:bg-[#d4b25c] text-[#0a1128] font-semibold rounded-full px-5 h-10 text-[13px] tracking-wide">
              <a href="#contact">Get in touch</a>
            </Button>
            <button className="lg:hidden text-white p-2" onClick={() => setMobileOpen(!mobileOpen)} aria-label="menu">
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#0a1128] px-6 py-5 space-y-1">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                className="block text-white/80 hover:text-[#c9a44c] py-2.5 text-sm font-medium">
                {l.label}
              </a>
            ))}
          </div>
        )}
      </nav>

      {/* ============ HERO ============ */}
      <section className="relative min-h-screen flex items-center pt-28 lg:pt-24 pb-16 overflow-hidden bg-[#0a1128]">
        {/* ambient backdrop */}
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-1/4 right-0 w-[55vw] h-[55vw] rounded-full bg-[#c9a44c]/[0.08] blur-[120px]" />
          <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] rounded-full bg-[#1e3a5f]/40 blur-[120px]" />
          <div className="absolute inset-0 opacity-[0.025]"
            style={{
              backgroundImage: "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }} />
        </div>

        <div className="container mx-auto px-6 lg:px-10 relative w-full">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-6 items-center">

            {/* LEFT — copy */}
            <div className="relative z-10">
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <Eyebrow>Pro Realtors · Colombo</Eyebrow>
              </motion.div>

              <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="text-[2.75rem] sm:text-[3.75rem] lg:text-[5.5rem] xl:text-[6.25rem] font-bold uppercase leading-[0.95] tracking-[-0.025em] text-white mb-7">
                Discover your<br />
                ideal <span className="text-[#c9a44c]">living</span><br />
                space.
              </motion.h1>

              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="text-base sm:text-[15px] text-white/55 max-w-md mb-9 leading-relaxed font-light">
                Discover premium real estate options designed for modern living across all 18 Colombo
                districts — where luxury meets convenience and lifestyle.
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="flex flex-wrap items-center gap-4 mb-12">
                <a href="#listings"
                  className="group inline-flex items-center gap-2 pl-6 pr-2 py-2 rounded-full bg-[#c9a44c] text-[#0a1128] font-semibold text-sm hover:bg-[#d4b25c] transition-colors shadow-[0_10px_30px_-10px_rgba(201,164,76,0.5)]">
                  Get Started
                  <span className="w-9 h-9 rounded-full bg-[#0a1128] flex items-center justify-center group-hover:rotate-45 transition-transform">
                    <ArrowRight size={15} className="text-[#c9a44c]" />
                  </span>
                </a>
                <a href="#contact"
                  className="inline-flex items-center gap-2 text-sm text-white/75 hover:text-white font-medium px-4 py-2 transition-colors">
                  Talk to an Agent
                </a>
              </motion.div>

              {/* compact search bar */}
              <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.4 }}
                className="bg-white/[0.04] backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden max-w-xl">
                <div className="flex border-b border-white/[0.06]">
                  {(["Buy", "Rent", "Sell"] as const).map((t) => (
                    <button key={t} onClick={() => setTab(t)}
                      className={`flex-1 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors relative ${
                        tab === t ? "text-[#c9a44c]" : "text-white/40 hover:text-white/70"
                      }`}>
                      {t}
                      {tab === t && (
                        <motion.div layoutId="tabline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#c9a44c]" />
                      )}
                    </button>
                  ))}
                </div>
                <div className="p-3 flex flex-col sm:flex-row gap-2">
                  <div className="flex-1 relative">
                    <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35" />
                    <select value={searchDistrict} onChange={(e) => setSearchDistrict(e.target.value)}
                      className="w-full appearance-none bg-white/[0.04] border border-white/10 rounded-xl text-white pl-10 pr-9 py-3 text-[13px] font-medium focus:outline-none focus:border-[#c9a44c]/40 cursor-pointer">
                      <option value="" className="bg-[#0f1b3d]">Select Colombo district</option>
                      {colomboDistricts.map((d) => <option key={d} value={d} className="bg-[#0f1b3d]">{d}</option>)}
                    </select>
                    <ChevronDown size={13} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/35 pointer-events-none" />
                  </div>
                  <Button onClick={handleSearch}
                    className="bg-white text-[#0a1128] hover:bg-white/90 font-semibold text-[13px] rounded-xl px-6 py-3 h-auto">
                    <Search size={14} className="mr-1.5" />
                    {tab === "Sell" ? "Valuation" : "Search"}
                  </Button>
                </div>
              </motion.div>

              {/* compact live stats inline */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.7 }}
                className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4">
                {liveStats.map((s) => (
                  <div key={s.v} className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-white tracking-tight">{s.k}</span>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-white/45">{s.v}</span>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* RIGHT — 3D house render */}
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex items-center justify-center">
              {/* glow under house */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-[80%] h-[80%] rounded-full bg-[#c9a44c]/15 blur-[100px]" />
              </div>
              <motion.img
                src={heroHouse.url}
                alt="Premium isometric home — Pro Realtors Colombo"
                className="relative w-full max-w-[640px] mx-auto drop-shadow-[0_40px_60px_rgba(0,0,0,0.55)]"
                animate={{ y: [0, -14, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* floating stat badge — top */}
              <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1 }}
                className="absolute top-6 left-0 lg:left-4 px-4 py-3 rounded-xl bg-white/[0.06] backdrop-blur-xl border border-white/10 shadow-xl hidden sm:flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#c9a44c]/15 flex items-center justify-center">
                  <ShieldCheck size={16} className="text-[#c9a44c]" strokeWidth={2} />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-white/50">Trusted by</div>
                  <div className="text-sm font-semibold text-white">500+ Families</div>
                </div>
              </motion.div>
              {/* floating stat badge — bottom right */}
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 1.2 }}
                className="absolute bottom-10 right-0 lg:right-2 px-4 py-3 rounded-xl bg-white/[0.06] backdrop-blur-xl border border-white/10 shadow-xl hidden sm:flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#c9a44c]/15 flex items-center justify-center">
                  <Star size={16} className="text-[#c9a44c] fill-[#c9a44c]" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-white/50">Rated</div>
                  <div className="text-sm font-semibold text-white">4.9 / 5.0</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ============ WHY ============ */}
      <section id="why" className="py-24 lg:py-32 bg-[#0a1128] border-t border-white/[0.05]">
        <div className="container mx-auto px-6 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-4">
              <SectionHeading
                eyebrow="Why Pro Realtors"
                title="Built on trust. Delivered with precision."
                sub="A senior team, verified inventory, and a process built for clarity — not pressure."
              />
            </div>
            <div className="lg:col-span-8 grid sm:grid-cols-2 gap-px bg-white/[0.06] border border-white/[0.06] rounded-2xl overflow-hidden">
              {features.map((f, i) => (
                <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.08 }}
                  className="p-8 lg:p-10 bg-[#0a1128] hover:bg-[#0f1b3d]/60 transition-colors group">
                  <f.icon size={22} className="text-[#c9a44c] mb-6" strokeWidth={1.5} />
                  <h3 className="text-lg font-semibold mb-2.5 tracking-tight">{f.title}</h3>
                  <p className="text-sm text-white/55 leading-relaxed">{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============ LISTINGS ============ */}
      <section id="listings" className="py-24 lg:py-32 bg-[#0c1530]">
        <div className="container mx-auto px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-8 mb-14">
            <div className="max-w-xl">
              <Eyebrow>Featured Listings</Eyebrow>
              <h2 className="text-[2rem] sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.1] tracking-tight">
                Handpicked properties this week
              </h2>
            </div>
            <Link to="/properties"
              className="text-sm text-[#c9a44c] font-semibold flex items-center gap-2 hover:gap-3 transition-all">
              View all listings <ArrowRight size={15} />
            </Link>
          </div>

          {featured.length === 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="aspect-[4/5] rounded-2xl bg-white/[0.03] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((p, i) => (
                <motion.div key={p.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.06 }}>
                  <Link to={`/property/${p.id}`} className="block group">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl mb-5 bg-[#0a1128]">
                      <img src={p.img_url || "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80"}
                        alt={p.title} loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-[800ms] ease-out" />
                      {p.tag && (
                        <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-[#0a1128]/85 backdrop-blur-sm text-[10px] uppercase tracking-[0.18em] font-semibold text-[#c9a44c] border border-[#c9a44c]/30">
                          {p.tag}
                        </div>
                      )}
                      <div className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-[#c9a44c] flex items-center justify-center opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all">
                        <ArrowRight size={16} className="text-[#0a1128]" />
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-white/45 mb-2 uppercase tracking-[0.15em]">
                      <MapPin size={11} /> {p.location}
                    </div>
                    <h3 className="text-lg font-semibold mb-3 tracking-tight line-clamp-1 group-hover:text-[#c9a44c] transition-colors">
                      {p.title}
                    </h3>
                    <div className="flex items-end justify-between pt-3 border-t border-white/[0.06]">
                      <div className="text-lg font-semibold text-white">
                        {p.price_value ? formatLKR(p.price_value) : p.price}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-white/45">
                        {p.beds > 0 && <span className="flex items-center gap-1"><Bed size={12} /> {p.beds}</span>}
                        {p.baths > 0 && <span className="flex items-center gap-1"><Bath size={12} /> {p.baths}</span>}
                        {p.sqft && <span className="flex items-center gap-1"><Maximize2 size={12} /> {p.sqft}</span>}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============ HOW IT WORKS ============ */}
      <section id="how" className="py-24 lg:py-32 bg-[#0a1128]">
        <div className="container mx-auto px-6 lg:px-10">
          <SectionHeading eyebrow="The Process" title="Three steps to your next move."
            sub="A clear, considered path — from first conversation to keys in hand." center />
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {steps.map((s, i) => (
              <motion.div key={s.n} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.12 }}
                className="relative p-8 lg:p-10 rounded-2xl border border-white/[0.07] bg-white/[0.02]">
                <div className="flex items-baseline gap-4 mb-5">
                  <span className="text-xs font-mono text-[#c9a44c] tracking-widest">{s.n}</span>
                  <span className="flex-1 h-px bg-white/10" />
                </div>
                <h3 className="text-xl font-semibold mb-3 tracking-tight">{s.title}</h3>
                <p className="text-sm text-white/55 leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ TESTIMONIALS ============ */}
      <section id="testimonials" className="py-24 lg:py-32 bg-[#0c1530] border-y border-white/[0.05]">
        <div className="container mx-auto px-6 lg:px-10">
          <SectionHeading eyebrow="Client Stories" title="Real results. Real people." center />
          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {testimonials.map((t, i) => (
              <motion.figure key={t.name} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-8 lg:p-10 rounded-2xl border border-white/[0.07] bg-[#0a1128]">
                <div className="flex gap-0.5 mb-6">
                  {[...Array(5)].map((_, k) => <Star key={k} size={13} className="text-[#c9a44c] fill-[#c9a44c]" />)}
                </div>
                <blockquote className="text-white/80 leading-relaxed font-light text-[15px] mb-7">
                  "{t.quote}"
                </blockquote>
                <figcaption className="pt-6 border-t border-white/[0.07]">
                  <div className="font-semibold text-sm tracking-tight">{t.name}</div>
                  <div className="text-xs text-white/45 mt-0.5">{t.role}</div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CONTACT ============ */}
      <section id="contact" className="py-24 lg:py-32 bg-[#0a1128]">
        <div className="container mx-auto px-6 lg:px-10">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-20 max-w-6xl mx-auto">
            <div className="lg:col-span-5">
              <Eyebrow>Get In Touch</Eyebrow>
              <h2 className="text-[2rem] sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.1] tracking-tight mb-6">
                Let's find your next property.
              </h2>
              <p className="text-white/60 text-base leading-relaxed mb-10">
                Tell us what you're looking for. A senior agent will call you back within 24 hours
                with a curated shortlist tailored to your brief.
              </p>
              <div className="space-y-5">
                <a href="tel:+94000000000" className="flex items-center gap-4 group">
                  <div className="w-11 h-11 rounded-xl border border-white/10 flex items-center justify-center group-hover:border-[#c9a44c]/40 group-hover:bg-[#c9a44c]/5 transition-all">
                    <Phone size={16} className="text-[#c9a44c]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/45 mb-0.5">Call us</div>
                    <div className="font-semibold text-sm">+94 XX XXX XXXX</div>
                  </div>
                </a>
                <a href="mailto:contact@example.com" className="flex items-center gap-4 group">
                  <div className="w-11 h-11 rounded-xl border border-white/10 flex items-center justify-center group-hover:border-[#c9a44c]/40 group-hover:bg-[#c9a44c]/5 transition-all">
                    <Mail size={16} className="text-[#c9a44c]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/45 mb-0.5">Email</div>
                    <div className="font-semibold text-sm">contact@example.com</div>
                  </div>
                </a>
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl border border-white/10 flex items-center justify-center">
                    <MapPin size={16} className="text-[#c9a44c]" strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/45 mb-0.5">Office</div>
                    <div className="font-semibold text-sm">Colombo 05, Sri Lanka</div>
                  </div>
                </div>
              </div>
            </div>

            <form onSubmit={handleLeadSubmit}
              className="lg:col-span-7 p-8 lg:p-10 rounded-2xl border border-white/[0.07] bg-[#0c1530] space-y-5">
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-white/55 mb-2 block">Full Name</label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="bg-white/[0.04] border-white/10 text-white h-12 rounded-xl focus-visible:ring-[#c9a44c]/30 focus-visible:border-[#c9a44c]/40"
                    placeholder="John Doe" />
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-white/55 mb-2 block">Phone</label>
                  <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="bg-white/[0.04] border-white/10 text-white h-12 rounded-xl focus-visible:ring-[#c9a44c]/30 focus-visible:border-[#c9a44c]/40"
                    placeholder="+94 7XXXXXXXX" />
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] text-white/55 mb-2 block">Email</label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="bg-white/[0.04] border-white/10 text-white h-12 rounded-xl focus-visible:ring-[#c9a44c]/30 focus-visible:border-[#c9a44c]/40"
                  placeholder="you@email.com" />
              </div>
              <div className="grid sm:grid-cols-2 gap-5">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-white/55 mb-2 block">I want to</label>
                  <Select value={form.intent} onValueChange={(v) => setForm({ ...form, intent: v as "Buy" | "Sell" | "Rent" })}>
                    <SelectTrigger className="bg-white/[0.04] border-white/10 text-white h-12 rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Buy">Buy</SelectItem>
                      <SelectItem value="Sell">Sell</SelectItem>
                      <SelectItem value="Rent">Rent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-[0.2em] text-white/55 mb-2 block">Preferred District</label>
                  <Select value={form.district} onValueChange={(v) => setForm({ ...form, district: v })}>
                    <SelectTrigger className="bg-white/[0.04] border-white/10 text-white h-12 rounded-xl">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent className="max-h-72">
                      {colomboDistricts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] text-white/55 mb-2 block">Anything specific? (optional)</label>
                <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="bg-white/[0.04] border-white/10 text-white rounded-xl focus-visible:ring-[#c9a44c]/30 focus-visible:border-[#c9a44c]/40"
                  rows={3} placeholder="Budget, bedrooms, timeline..." />
              </div>
              <Button type="submit" disabled={submitting}
                className="w-full bg-[#c9a44c] hover:bg-[#d4b25c] text-[#0a1128] font-semibold h-12 rounded-xl text-sm">
                {submitting ? "Sending..." : "Request a Call Back"} <ArrowRight size={15} className="ml-2" />
              </Button>
              <p className="text-[11px] text-white/40 text-center">
                By submitting, you agree we may contact you about your enquiry.
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section id="faq" className="py-24 lg:py-32 bg-[#0c1530] border-t border-white/[0.05]">
        <div className="container mx-auto px-6 lg:px-10 max-w-3xl">
          <SectionHeading eyebrow="FAQ" title="Questions, answered." center />
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`q${i}`}
                className="border border-white/[0.07] rounded-xl px-6 bg-[#0a1128] data-[state=open]:border-[#c9a44c]/30 transition-colors">
                <AccordionTrigger className="text-left hover:no-underline font-semibold py-5 text-[15px] tracking-tight">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-white/60 leading-relaxed pb-5 text-sm">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer className="bg-[#070d1f] pt-20 pb-10 border-t border-white/[0.05]">
        <div className="container mx-auto px-6 lg:px-10">
          <div className="grid md:grid-cols-12 gap-10 mb-16">
            <div className="md:col-span-5">
              <img src="/logo.png" alt="Pro Realtors" className="h-14 w-auto mb-6 object-contain" />
              <p className="text-sm text-white/50 leading-relaxed max-w-sm">
                Sri Lanka's trusted real estate partner — buying, selling and renting verified
                property across every Colombo district.
              </p>
              <div className="flex gap-2 mt-7">
                {[Facebook, Instagram, Linkedin].map((Icon, i) => (
                  <a key={i} href="#"
                    className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-[#c9a44c] hover:border-[#c9a44c] hover:text-[#0a1128] text-white/60 transition-all">
                    <Icon size={15} strokeWidth={1.5} />
                  </a>
                ))}
              </div>
            </div>
            <div className="md:col-span-3">
              <h4 className="text-[10px] uppercase tracking-[0.25em] text-white/45 font-semibold mb-5">Explore</h4>
              <ul className="space-y-3 text-sm text-white/65">
                {navLinks.map((l) => (
                  <li key={l.href}><a href={l.href} className="hover:text-[#c9a44c] transition-colors">{l.label}</a></li>
                ))}
              </ul>
            </div>
            <div className="md:col-span-4">
              <h4 className="text-[10px] uppercase tracking-[0.25em] text-white/45 font-semibold mb-5">Contact</h4>
              <ul className="space-y-3 text-sm text-white/65">
                <li className="flex items-center gap-2"><Phone size={13} /> +94 XX XXX XXXX</li>
                <li className="flex items-center gap-2"><Mail size={13} /> contact@example.com</li>
                <li className="flex items-center gap-2"><MapPin size={13} /> Colombo 05, Sri Lanka</li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row gap-4 justify-between items-center text-xs text-white/40">
            <div>© {new Date().getFullYear()} Pro Realtors. All rights reserved.</div>
            <div>prorealtors.lk</div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;