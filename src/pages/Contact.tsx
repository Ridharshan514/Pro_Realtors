import { useState } from "react";
import { motion } from "framer-motion";
import { useTextReveal } from "@/hooks/useTextReveal";
import { Phone, Mail, MapPin, Send, Facebook, Instagram, Twitter, Linkedin } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import PageLayout from "@/components/PageLayout";
import SEOHead from "@/components/SEOHead";

const Contact = () => {
  const [formData, setFormData] = useState({ name: "", email: "", phone: "" , message: "" });
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (!name || !email || !message) {
      toast.error("Please fill in all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setSending(true);
    const { error } = await supabase.from("contact_inquiries").insert({
      name,
      email,
      phone: formData.phone.trim() || null,
      message,
    });
    setSending(false);

    if (error) {
      toast.error("Failed to send message. Please try again.");
      return;
    }

    toast.success("Message sent successfully! We'll get back to you soon.");
    setFormData({ name: "", email: "", phone: "", message: "" });
  };

  return (
    <PageLayout>
      <SEOHead
        title="Contact Pro Realtors | Get in Touch for Property Services in Colombo"
        description="Contact Pro Realtors for property sales, rentals, valuations and real estate services in Colombo, Sri Lanka. Call +94 XX XXX XXXX or visit us at Colombo 05, Sri Lanka."
        canonical="/contact"
      />
      {/* Hero Banner */}
      <section className="relative pt-32 pb-16 bg-[#0d1117] overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-blue-900/10 rounded-full blur-[150px] pointer-events-none" />
        
        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-[10px] font-bold text-amber-500 tracking-[0.5em] uppercase pl-6 inline-block mb-6 relative"
          >
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-px bg-amber-500" />
            Get In Touch
          </motion.span>
          <h1
            className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white tracking-tight leading-tight uppercase"
          >
            Contact Us
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-white/60 mt-8 max-w-2xl mx-auto text-lg font-medium leading-relaxed"
          >
            Connect with our professional real estate consultants for perfectly aligned property advice.
          </motion.p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="relative py-12 bg-white overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-start max-w-6xl mx-auto">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-1"
            >
              <h2 className="text-3xl font-bold text-foreground mb-4 uppercase tracking-tight">Send Us a <span className="italic" style={{ background: "linear-gradient(135deg, #e8a000, #c8820a)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>Message</span></h2>
              <p className="text-foreground/50 font-medium mb-10">Our consultants are ready to assist with your inquiries.</p>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40 mb-3 block">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white border border-muted px-6 py-4 text-foreground placeholder:text-foreground/20 outline-none focus:border-primary transition-all font-medium rounded-lg"
                    placeholder="Your name"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <label className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40 mb-3 block">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-white border border-muted px-6 py-4 text-foreground placeholder:text-foreground/20 outline-none focus:border-primary transition-all font-medium rounded-lg"
                      placeholder="you@email.com"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40 mb-3 block">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-white border border-muted px-6 py-4 text-foreground placeholder:text-foreground/20 outline-none focus:border-primary transition-all font-medium rounded-lg"
                      placeholder="+94 7XX XXX XXX"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40 mb-3 block">
                    Message
                  </label>
                  <textarea
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    rows={5}
                    className="w-full bg-white border border-muted px-6 py-4 text-foreground placeholder:text-foreground/20 outline-none focus:border-primary transition-all font-medium rounded-lg resize-none"
                    placeholder="How can we assist you?"
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full sm:w-auto text-[#1a1200] px-10 py-5 rounded-xl font-bold uppercase tracking-widest text-xs h-auto relative overflow-hidden group shadow-[0_0_30px_rgba(232,160,0,0.3)] border-none disabled:opacity-50"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-[#f5c518] to-[#e8a000] rotate-180 transition-transform duration-500 group-hover:scale-105" />
                  <span className="relative z-10 flex items-center justify-center gap-4">
                    {sending ? "Sending..." : "Send Message"}
                    <Send size={16} />
                  </span>
                </button>
              </form>
            </motion.div>

            {/* Quick Contact Info to fill the gap */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:col-span-1 space-y-8 lg:pt-24"
            >
              <div className="bg-[#f8f9fa] p-10 rounded-[2rem] border border-muted space-y-8">
                <div>
                  <h3 className="text-xl font-bold text-foreground mb-2">Direct Support</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">Our dedicated team is ready to provide you with expert guidance and support for all your property needs.</p>
                </div>
                
                <div className="space-y-6">
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0 border border-muted">
                      <Phone size={18} className="text-amber-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Phone</p>
                      <p className="font-bold text-foreground">+94 XX XXX XXXX</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0 border border-muted">
                      <Mail size={18} className="text-amber-500" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Email</p>
                      <p className="font-bold text-foreground">contact@example.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Location Showcase (Redesigned) */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1 }}
              className="lg:col-span-2 bg-white rounded-[2rem] border border-muted shadow-2xl overflow-hidden flex flex-col lg:flex-row min-h-[500px]"
            >
              {/* Left Panel: Info */}
              <div className="lg:w-[40%] p-10 sm:p-14 bg-[#f8f9fa] flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-muted">
                <div className="flex items-center gap-6 mb-12">
                  <div className="w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center shrink-0 border border-muted/50">
                    <MapPin size={36} className="text-[#1a1200]" />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black uppercase tracking-tight text-[#1a1200] leading-none mb-2">Colombo</h3>
                    <p className="text-[10px] font-bold text-amber-600 tracking-[0.4em] uppercase">Headquarters</p>
                  </div>
                </div>

                <div className="space-y-10">
                  <section>
                    <p className="text-sm font-black text-[#1a1200] uppercase mb-4 tracking-widest">Office Location</p>
                    <div className="text-foreground/60 font-medium text-base leading-relaxed space-y-1">
                      <p>Colombo 05</p>
                      <p>Colombo 05</p>
                      <p>Sri Lanka</p>
                    </div>
                  </section>

                  <section className="space-y-4">
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-foreground/30 uppercase tracking-widest mb-1">Mobile</span>
                      <a href="tel:+94000000000" className="text-lg font-bold text-foreground hover:text-amber-600 transition-colors">+94 XX XXX XXXX</a>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] font-bold text-foreground/30 uppercase tracking-widest mb-1">Email</span>
                      <a href="mailto:contact@example.com" className="text-lg font-bold text-foreground hover:text-amber-600 transition-colors lowercase">contact@example.com</a>
                    </div>
                  </section>
                </div>
              </div>

              {/* Right Panel: Map Embed */}
              <div className="flex-1 relative min-h-[400px] bg-muted/20">
                <iframe 
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.972337775986!2d79.8663806!3d6.8939226!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ae25960098f98ff%3A0xe5a3637e7592678f!2zMTEgRmlmZSBSZCwgQ29sb21ibyAwMDUwMA!5e0!3m2!1sen!2slk!4v1712166418847!5m2!1sen!2slk"
                  className="absolute inset-0 w-full h-full border-0 grayscale hover:grayscale-0 transition-all duration-700" 
                  allowFullScreen 
                  loading="lazy" 
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </motion.div>

            {/* Social Channels (Simplified) */}
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="lg:col-span-2 pt-6 flex flex-col items-center justify-center gap-8"
            >
              <div className="flex items-center gap-4 w-full justify-center">
                <span className="flex-1 h-px bg-muted" />
                <p className="text-[10px] font-bold tracking-[0.4em] uppercase text-foreground/30 whitespace-nowrap">Connect With Us</p>
                <span className="flex-1 h-px bg-muted" />
              </div>
              <div className="flex gap-6">
                {[Facebook, Instagram, Twitter, Linkedin].map((Icon, i) => (
                  <motion.a
                    key={i}
                    href="#"
                    whileHover={{ scale: 1.2, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-14 h-14 rounded-2xl bg-white border border-muted shadow-sm flex items-center justify-center text-foreground/40 hover:text-amber-500 hover:border-amber-500 transition-all duration-300"
                  >
                    <Icon size={24} />
                  </motion.a>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default Contact;
