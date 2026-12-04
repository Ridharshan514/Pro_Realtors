import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";

const logo = "/logo.png";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "Company", href: "/company" },
  { label: "Properties", href: "/properties" },
  { label: "Testimonials", href: "/#testimonials" },
];

const Header = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "glass-strong py-3" : "py-4"
      }`}
    >
      <div className="container mx-auto flex items-center justify-between px-6">
        <img src={logo} alt="Pro Realtors" className="h-20 md:h-24 w-auto object-contain origin-left" />

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="relative text-sm font-medium text-foreground/80 hover:text-foreground transition-colors after:absolute after:bottom-[-4px] after:left-0 after:h-[2px] after:w-0 after:gold-gradient after:transition-all after:duration-300 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <a
          href="#contact"
          className="hidden md:inline-flex items-center px-6 py-2.5 rounded-full border border-primary/50 text-primary text-sm font-semibold hover:gold-gradient hover:text-primary-foreground hover:border-transparent transition-all duration-300 hover:gold-glow"
        >
          Contact Us
        </a>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden text-foreground"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden glass-strong mt-2 mx-4 rounded-xl p-6 flex flex-col gap-4">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="text-foreground/80 hover:text-primary transition-colors font-medium"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#contact"
            className="gold-gradient text-primary-foreground text-center py-2.5 rounded-full font-semibold"
          >
            Contact Us
          </a>
        </div>
      )}
    </header>
  );
};

export default Header;
