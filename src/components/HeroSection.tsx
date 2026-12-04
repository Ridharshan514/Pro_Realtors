import { useState, useRef, useEffect, useCallback } from "react";
import { ArrowRight, Search, Play, FileText, ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import gsap from "gsap";
import { Button } from "@/components/ui/button";
import heroVideo1 from "@/assets/hero-video-1.mp4";
import heroVideo3 from "@/assets/hero-video-3.mp4";

const videos = [heroVideo1, heroVideo3];

const HeroSection = () => {
  const [activeTab, setActiveTab] = useState<"buy" | "rent">("buy");
  const [currentVideo, setCurrentVideo] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([null, null]);

  const { scrollYProgress, scrollY } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const y1 = useTransform(scrollY, [0, 1000], [0, 200]);
  const y2 = useTransform(scrollY, [0, 1000], [0, -100]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/properties?search=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate("/properties");
    }
  };

  // Cycle videos on ended
  const handleVideoEnd = useCallback(() => {
    setCurrentVideo((prev) => (prev + 1) % videos.length);
  }, []);

  // Play the active video when it changes
  useEffect(() => {
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === currentVideo) {
        v.currentTime = 0;
        v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }, [currentVideo]);

  // GSAP text reveals
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (labelRef.current) {
        gsap.fromTo(labelRef.current, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.3 });
      }

      if (headlineRef.current) {
        headlineRef.current.innerHTML = "";
        const lines = ["Property", "Professionals"];
        lines.forEach((line) => {
          const lineDiv = document.createElement("div");
          lineDiv.style.overflow = "hidden";
          line.split("").forEach((char) => {
            const span = document.createElement("span");
            span.textContent = char === " " ? "\u00A0" : char;
            span.style.display = "inline-block";
            span.style.transform = "translateY(120%)";
            lineDiv.appendChild(span);
          });
          headlineRef.current!.appendChild(lineDiv);
        });

        const allChars = headlineRef.current.querySelectorAll("span");
        gsap.to(allChars, {
          y: 0,
          duration: 0.7,
          stagger: 0.02,
          delay: 0.5,
          ease: "power3.out",
        });
      }

      if (descRef.current) {
        gsap.fromTo(descRef.current, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, delay: 1.2, ease: "power2.out" });
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-[90vh] flex items-center overflow-hidden bg-[#0d1117]"
    >
      {/* Video Background with Crossfade */}
      <div className="absolute inset-0 z-0">
        {videos.map((src, i) => (
          <video
            key={i}
            ref={(el) => { videoRefs.current[i] = el; }}
            autoPlay={i === 0}
            muted
            playsInline
            loop
            onEnded={i === currentVideo ? handleVideoEnd : undefined}
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 brightness-[1.05] contrast-[1.08] saturate-[1.1]"
            style={{ opacity: i === currentVideo ? 1 : 0 }}
          >
            <source src={src} type="video/mp4" />
          </video>
        ))}
        {/* Rich cinematic gradient — deep navy at bottom fades to transparent */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(10,14,25,0.92) 0%, rgba(10,14,25,0.65) 30%, rgba(10,14,25,0.25) 60%, rgba(10,14,25,0.1) 100%)",
          }}
        />
        {/* Subtle left vignette for text legibility */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(10,14,25,0.7) 0%, rgba(10,14,25,0.3) 50%, transparent 100%)",
          }}
        />
        {/* Ambient gold glow bottom-left */}
        <div
          className="absolute bottom-0 left-0 w-[500px] h-[300px] pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at bottom left, rgba(232,160,0,0.18) 0%, transparent 70%)",
          }}
        />
      </div>

      <div className="container mx-auto px-6 relative z-10 h-full flex flex-col justify-center pt-10">
        <div className="max-w-3xl">
          <motion.span
            ref={labelRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-[10px] font-bold tracking-[0.5em] uppercase pl-4 block mb-6 flex items-center gap-3"
            style={{ color: "hsl(42 90% 55%)", borderLeft: "2px solid hsl(42 90% 50% / 0.6)" }}
          >
            Property Professionals
          </motion.span>
          <motion.h1
            ref={headlineRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl sm:text-5xl lg:text-7xl font-bold text-white mb-6 uppercase tracking-tight leading-tight"
          >
            Find Your{" "}
            <span
              className="italic"
              style={{
                background: "linear-gradient(135deg, #ffd65e 0%, #e8a000 50%, #c8820a 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Perfect
            </span>{" "}
            Property
          </motion.h1>

          <motion.p
            ref={descRef}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-white/75 max-w-lg text-lg sm:text-xl font-medium mb-12 leading-relaxed"
          >
            A balanced, trustworthy approach to finding exceptional homes in Sri Lanka.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="backdrop-blur-md bg-foreground/30 p-4 rounded-3xl sm:rounded-full border border-white/10 max-w-2xl shadow-2xl relative"
          >
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row items-center gap-3">
              <div className="flex-1 w-full relative flex items-center">
                <Search size={20} className="text-white/50 absolute left-6" />
                <input
                  type="text"
                  placeholder="Search by neighborhood, city, or property name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent border-none text-white px-14 py-4 focus:outline-none placeholder:text-white/50 font-medium"
                />
              </div>
              <Button type="submit" size="lg" className="w-full sm:w-auto rounded-2xl sm:rounded-full font-bold uppercase tracking-widest text-xs px-10 relative overflow-hidden group shadow-[0_0_30px_rgba(232,160,0,0.4)]">
                <div className="absolute inset-0 bg-gradient-to-r from-[#f5c518] to-[#e8a000] rotate-180 transition-transform duration-500 group-hover:scale-105" />
                <span className="relative z-10 text-[#1a1200] flex items-center gap-2">Search Properties <ArrowRight size={16} /></span>
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
