import { Facebook, Instagram, Twitter, Linkedin, Phone, Mail, MapPin } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const logo = "/logo.png";

const Footer = () => (
  <footer id="contact" className="py-20 sm:py-28 pb-28 md:pb-20 bg-[#101010] relative overflow-hidden">
    <div className="container mx-auto px-6 relative z-10">
      {/* Logo + description — full width on mobile */}
      <div className="max-w-xs mb-12 md:mb-0">
        <Link to="/"><img src={logo} alt="Pro Realtors" className="h-16 md:h-20 mb-8 object-contain invert brightness-0 origin-left" /></Link>
        <p className="text-sm text-gray-400 leading-relaxed font-medium">
          A balanced and trustworthy real estate platform providing exceptional property solutions in Sri Lanka.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-16 mb-20 mt-10">
        {/* Navigation */}
        <div>
          <h4 className="text-[11px] font-bold tracking-[0.4em] uppercase text-primary mb-8 md:mb-10">Navigation</h4>
          <ul className="space-y-3 md:space-y-4">
            {[
              { label: "Home", href: "/" },
              { label: "Company", href: "/company" },
              { label: "Properties", href: "/properties" },
              { label: "Contact", href: "/#contact" }
            ].map((link) => (
              <li key={link.label}>
                <Link to={link.href} className="text-sm text-gray-400 hover:text-primary transition-colors uppercase tracking-widest font-medium">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Services */}
        <div>
          <h4 className="text-[11px] font-bold tracking-[0.4em] uppercase text-primary mb-8 md:mb-10">Services</h4>
          <ul className="space-y-3 md:space-y-4">
            {["Sales & Leasing", "Valuation", "Investment", "Management"].map((s) => (
              <li key={s}>
                <Link to="#" className="text-sm text-gray-400 hover:text-primary transition-colors uppercase tracking-widest font-medium">
                  {s}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h4 className="text-[11px] font-bold tracking-[0.4em] uppercase text-primary mb-8 md:mb-10">Contact</h4>
          <ul className="space-y-4 md:space-y-6">
            <li className="flex items-center gap-3 md:gap-4 text-sm text-gray-300 font-medium">
              <Phone size={18} className="text-primary shrink-0" /> +94 XX XXX XXXX
            </li>
            <li className="flex items-center gap-3 md:gap-4 text-sm text-gray-300 font-medium">
              <Mail size={18} className="text-primary shrink-0" /> contact@example.com
            </li>
            <li className="flex items-start gap-3 md:gap-4 text-sm text-gray-300 font-medium">
              <MapPin size={18} className="text-primary shrink-0 mt-0.5" /> 
              <a href="https://share.google/72UbDDZRYmf9TuFKt" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
                Colombo 05, Sri Lanka
              </a>
            </li>
          </ul>
        </div>

        {/* Social */}
        <div>
          <h4 className="text-[11px] font-bold tracking-[0.4em] uppercase text-primary mb-8 md:mb-10">Follow Us</h4>
          <div className="flex gap-3">
            {[Facebook, Instagram, Twitter, Linkedin].map((Icon, i) => (
              <motion.a
                key={i}
                href="#"
                whileHover={{ y: -5 }}
                className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-gray-400 hover:text-primary transition-all"
              >
                <Icon size={18} />
              </motion.a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 pt-10 flex flex-col md:flex-row items-center justify-between gap-6 text-[10px] font-bold text-gray-500 tracking-[0.2em] uppercase">
        <p>© 2026 PRO REALTORS. ALL RIGHTS RESERVED.</p>
        <div className="flex gap-10">
          <Link to="#" className="hover:text-primary transition-colors">Privacy</Link>
          <Link to="#" className="hover:text-primary transition-colors">Terms</Link>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
