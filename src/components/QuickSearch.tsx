import { motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

import colombo01 from "@/assets/locations/colombo-01.jpg";
import colombo02 from "@/assets/locations/colombo-02.jpg";
import colombo03 from "@/assets/locations/colombo-03.jpg";
import colombo04 from "@/assets/locations/colombo-04.jpg";
import colombo05 from "@/assets/locations/colombo-05.jpg";
import colombo07 from "@/assets/locations/colombo-07.jpg";

const topLocations = [
  { 
    name: "Colombo 03", 
    img: colombo03, 
    count: 42, 
    className: "col-span-1 md:col-span-2 md:row-span-2",
    featured: true 
  },
  { 
    name: "Colombo 07", 
    img: colombo07, 
    count: 16, 
    className: "col-span-1 md:col-span-2 md:row-span-1",
    featured: false 
  },
  { 
    name: "Colombo 02", 
    img: colombo02, 
    count: 14, 
    className: "col-span-1 md:col-span-1 md:row-span-1",
    featured: false 
  },
  { 
    name: "Colombo 04", 
    img: colombo04, 
    count: 4, 
    className: "col-span-1 md:col-span-1 md:row-span-1",
    featured: false 
  },
  { 
    name: "Colombo 05", 
    img: colombo05, 
    count: 8, 
    className: "col-span-1 md:col-span-2 md:row-span-1 md:col-start-3",
    featured: false 
  },
  { 
    name: "Colombo 01", 
    img: colombo01, 
    count: 12,
    className: "col-span-1 md:col-span-2 md:row-span-1",
    featured: false
  }
];

const QuickSearch = () => {
  return (
    <section className="relative py-12 md:py-16 noise-bg overflow-hidden bg-white">
      <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-7xl">
        
        {/* Header imitating the screenshot style */}
        <div className="flex items-center justify-between mb-8 md:mb-10">
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-2xl sm:text-3xl md:text-[34px] font-bold text-[#0a1128] tracking-tight"
          >
            Find Property by City
          </motion.h2>
          
          <div className="hidden sm:flex items-center gap-2">
            <button className="w-10 h-10 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:text-amber-500 hover:border-amber-400 transition-colors">
              <ChevronLeft size={20} className="w-5 h-5" />
            </button>
            <button className="w-10 h-10 rounded-lg border border-red-500 flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors">
              <ChevronRight size={20} className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-y-6 gap-x-2 md:gap-3 lg:gap-4 md:auto-rows-[180px] lg:auto-rows-[200px]">
          {topLocations.map((loc, i) => (
            <motion.div
              key={loc.name}
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className={`flex flex-col items-center md:block md:w-auto md:h-auto ${loc.className}`}
            >
              <Link
                to={`/properties?search=${encodeURIComponent(loc.name)}`}
                className="group relative flex flex-col items-center w-full h-full md:block md:rounded-2xl md:overflow-hidden md:shadow-sm md:hover:shadow-[0_10px_30px_-10px_rgba(232,160,0,0.25)] transition-all duration-500"
              >
                {/* Mobile: Circular Avatar | Desktop: Full Rect Image */}
                <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-full md:h-full rounded-full md:rounded-none overflow-hidden shadow-md md:shadow-none ring-2 ring-white md:ring-0 mb-2 md:mb-0 transition-transform duration-500 group-hover:scale-105 group-hover:ring-amber-400">
                  <img
                    src={loc.img}
                    alt={loc.name}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  {/* Clean gradient overlay (Desktop only) */}
                  <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 opacity-90 transition-opacity duration-500 group-hover:opacity-100" />
                </div>
                
                {/* Text Content */}
                <div className="text-center md:text-left md:absolute md:bottom-0 md:left-0 md:right-0 md:p-5 z-20 md:flex md:items-end md:justify-between w-full px-1">
                  <div>
                    <h3 className={`font-bold leading-tight mb-0.5 md:text-white transition-colors group-hover:text-amber-500 md:group-hover:text-white ${loc.featured ? 'text-[12px] md:text-2xl' : 'text-[12px] md:text-xl'} text-gray-900`}>
                      {loc.name}
                    </h3>
                    <p className="text-[10px] font-bold md:font-medium text-gray-400 md:text-white/80 uppercase tracking-wider md:tracking-normal md:normal-case md:text-xs">
                      {loc.count} <span className="hidden md:inline">properties</span>
                    </p>
                  </div>

                  {/* Modern Hover element - just sliding arrow to keep it clean (Desktop only) */}
                  <div className="hidden md:block translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                    <ArrowRight size={18} className="text-amber-400" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default QuickSearch;
