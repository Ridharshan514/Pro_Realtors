import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation, Link } from "react-router-dom";

const logo = "/logo.png";

const navLinks = [
  { label: "Home", href: "/" },
  { label: "About & Services", href: "/company" },
  { label: "Properties", href: "/properties" },
  { label: "Contact", href: "/contact" },
];

const menuVariants = {
  hidden: { clipPath: "circle(0% at calc(100% - 48px) 48px)" },
  visible: {
    clipPath: "circle(150% at calc(100% - 48px) 48px)",
    transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] as const },
  },
  exit: {
    clipPath: "circle(0% at calc(100% - 48px) 48px)",
    transition: { duration: 0.6, ease: [0.76, 0, 0.24, 1] as const },
  },
};

const linkVariants = {
  hidden: { y: 80, opacity: 0, rotateX: -40 },
  visible: (i: number) => ({
    y: 0,
    opacity: 1,
    rotateX: 0,
    transition: { delay: 0.3 + i * 0.08, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
  }),
  exit: { y: -40, opacity: 0, transition: { duration: 0.3 } },
};

const CinematicNav = () => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <>
      {/* Top bar */}
      <header
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 bg-white ${
          scrolled ? "py-3 border-b border-muted shadow-sm" : "py-4 md:py-5"
        }`}
      >
        <div className="container mx-auto flex items-center justify-between px-6">
          <Link to="/" className="flex items-center" onClick={() => setOpen(false)}>
            <img src={logo} alt="Pro Realtors" className="h-16 md:h-20 w-auto object-contain origin-left relative z-10" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-10 lg:gap-12">
            {navLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className={`text-[13px] font-semibold transition-colors duration-300 relative group uppercase tracking-widest ${
                  location.pathname === item.href ? "text-primary" : "text-foreground/70 hover:text-foreground"
                }`}
              >
                {item.label}
              </a>
            ))}
            <button
              onClick={() => navigate("/list-property")}
              className="px-6 py-2.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-all duration-300 hover:scale-105 active:scale-95 text-white"
              style={{
                background: "linear-gradient(135deg, #f5c518, #e8a000)",
                boxShadow: "0 6px 20px rgba(232,160,0,0.35)",
                color: "#1a1200",
              }}
            >
              List Property
            </button>
          </nav>

          {/* Hamburger (Mobile) */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5"
          >
            <span className={`block w-6 h-[2px] bg-foreground transition-all ${open ? "rotate-45 translate-y-[8px]" : ""}`} />
            <span className={`block w-6 h-[2px] bg-foreground transition-all ${open ? "opacity-0" : ""}`} />
            <span className={`block w-6 h-[2px] bg-foreground transition-all ${open ? "-rotate-45 -translate-y-[8px]" : ""}`} />
          </button>
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[99] bg-white pt-24 px-6 md:hidden"
          >
            <nav className="flex flex-col gap-6">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="text-2xl font-bold text-foreground border-b border-muted pb-4"
                >
                  {link.label}
                </a>
              ))}
              <button
                onClick={() => {
                  setOpen(false);
                  navigate("/list-property");
                }}
                className="py-4 rounded-lg font-bold uppercase tracking-widest mt-4 text-sm"
                style={{
                  background: "linear-gradient(135deg, #f5c518, #e8a000)",
                  boxShadow: "0 6px 20px rgba(232,160,0,0.35)",
                  color: "#1a1200",
                }}
              >
                List Property
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CinematicNav;
