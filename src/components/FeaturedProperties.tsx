import { Bed, Bath, Maximize, MapPin, Home, Building2, Store, TreePine } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useProperties } from "@/hooks/useProperties";
import PropertyImageCarousel from "@/components/PropertyImageCarousel";
import SoldOverlay from "@/components/SoldOverlay";
import { formatPriceDisplay } from "@/lib/utils";

const FeaturedProperties = () => {
  const { data: allProperties = [] } = useProperties();
  const featured = allProperties.filter((p) => p.is_featured);
  // Show 3 For Sale + 3 For Rent from featured, fallback to first 6 featured
  const forSale = featured.filter((p) => p.tag === "For Sale").slice(0, 3);
  const forRent = featured.filter((p) => p.tag === "For Rent").slice(0, 3);
  const filtered = [...forSale, ...forRent];

  return (
    <section id="properties" className="relative py-16 sm:py-20 lg:py-24 noise-bg overflow-hidden bg-[#f9fafb]">
      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
          <div className="max-w-2xl text-left">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1f2937] flex items-center gap-4">
              Featured Properties
              <div className="h-[2px] w-24 bg-red-500 rounded-full" />
            </h2>
          </div>
        </div>

        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 mt-8">
          {filtered.map((p, i) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.4 }}
              className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.08)] hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.12)] transition-all duration-300 flex flex-col"
            >
              <Link to={`/property/${p.id}`} className="block h-full p-2.5 sm:p-0 flex flex-row sm:flex-col gap-3.5 sm:gap-0 group-hover:-translate-y-1 transition-transform duration-300">
                <div className={`relative w-[110px] sm:w-full shrink-0 aspect-auto sm:aspect-[16/10] rounded-[18px] sm:rounded-none overflow-hidden bg-gray-100 border border-border sm:border-0 shadow-sm sm:shadow-none`}>
                  {p.is_sold && <SoldOverlay size="md" tag={p.tag} />}
                  <PropertyImageCarousel
                    images={p.images || []}
                    imgUrl={p.img_url}
                    alt={p.title}
                    className="absolute inset-0 sm:relative sm:inset-auto transition-transform duration-700 group-hover:scale-105"
                  />
                  {/* Category Badge - Exactly like the layout */}
                  <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-10 bg-white/90 backdrop-blur-sm text-gray-900 px-1.5 py-0.5 rounded shadow-sm text-[9px] font-bold flex items-center gap-1 sm:px-2.5 sm:py-1 sm:text-[11px] sm:gap-1.5">
                    {p.category === "houses" ? <Home size={11} className="text-gray-900 sm:w-[13px] sm:h-[13px]" /> : 
                     p.category === "apartments" ? <Building2 size={11} className="text-gray-900 sm:w-[13px] sm:h-[13px]" /> : 
                     p.category === "commercial" ? <Store size={11} className="text-gray-900 sm:w-[13px] sm:h-[13px]" /> : <TreePine size={11} className="text-gray-900 sm:w-[13px] sm:h-[13px]"/>}
                     <span className="hidden sm:inline capitalize">{p.category}</span>
                  </div>
                  <div className="hidden sm:flex absolute top-2 right-2 z-10 flex-col items-end gap-1.5">
                    <div className={`${p.tag === "For Rent" ? "bg-[#e8a000] shadow-[#e8a000]/40" : "bg-[#ff0000] shadow-[#ff0000]/40"} text-white px-4 py-1.5 rounded-md shadow-lg text-[15px] font-black uppercase tracking-widest border border-white/20`}>
                      {p.tag.replace("For ", "")}
                    </div>
                    {/* Fake Urgent badge for a busy feel on desktop */}
                    <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white px-2 py-0.5 rounded shadow-sm text-[9px] font-bold uppercase tracking-widest flex items-center gap-1">
                      🔥 URGENT
                    </div>
                  </div>
                  
                  {/* Location Overlay on Image Bottom (Hidden on Mobile Horizontal Layout) */}
                  <div className="hidden sm:block absolute bottom-0 left-0 right-0 w-full bg-gradient-to-t from-black/80 via-black/40 to-transparent pt-10 pb-2 px-3 z-10">
                    <div className="flex items-center gap-1.5 text-white">
                      <MapPin size={14} className="text-white shrink-0" strokeWidth={2.5} />
                      <span className="text-[12px] md:text-[13px] font-bold truncate tracking-wide text-shadow-sm">{p.location}</span>
                    </div>
                  </div>
                </div>
                
                <div className="py-1 pr-1 sm:p-3.5 md:p-4 flex-1 flex flex-col justify-center sm:justify-between bg-white z-0 relative">
                  <div>
                    {/* Title with Badge on mobile */}
                    <div className="flex justify-between items-start gap-2 mb-0.5 sm:mb-0">
                      <h3 className="text-[14px] leading-snug sm:text-[15px] md:text-[16px] font-bold text-gray-900 sm:leading-tight line-clamp-2 transition-colors">
                        {p.title}
                      </h3>
                      <div className={`sm:hidden ${p.tag === "For Rent" ? "bg-blue-600/10 text-blue-600 border-blue-600/20 shadow-sm" : "bg-[#ff0000]/10 text-[#ff0000] border-[#ff0000]/20 shadow-sm"} px-3 py-1.5 rounded-full text-[13px] font-black uppercase tracking-widest shrink-0 mt-0.5 border`}>
                        {p.tag.replace("For ", "")}
                      </div>
                    </div>
                    
                    {/* Price - Huge Red */}
                    <p className="text-[15px] sm:text-[19px] md:text-[21px] font-black text-[#ff0000] mt-1 mb-1.5 sm:mt-1.5 sm:mb-2.5 tracking-tight">
                      {formatPriceDisplay(p.price)}
                    </p>
                    
                    {/* Specs squished layer - HIGHLY VISIBLE */}
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 md:gap-3 mt-1 mb-1.5 sm:mb-2">
                       {p.beds > 0 && (
                        <div className="flex items-center gap-1 sm:gap-1.5 bg-blue-50/80 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded sm:rounded-md border border-blue-100">
                          <Bed size={13} className="text-blue-600 sm:w-4 sm:h-4 w-[12px] h-[12px]" strokeWidth={2.5} /> 
                          <span className="text-[11px] sm:text-[13px] font-extrabold text-gray-800">{p.beds} <span className="hidden sm:inline font-semibold text-gray-500 text-[10px] sm:text-[11px] ml-0.5 uppercase tracking-wide">Beds</span></span>
                        </div>
                      )}
                      {p.baths > 0 && (
                        <div className="flex items-center gap-1 sm:gap-1.5 bg-blue-50/80 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded sm:rounded-md border border-blue-100">
                          <Bath size={13} className="text-blue-600 sm:w-4 sm:h-4 w-[12px] h-[12px]" strokeWidth={2.5} /> 
                          <span className="text-[11px] sm:text-[13px] font-extrabold text-gray-800">{p.baths} <span className="hidden sm:inline font-semibold text-gray-500 text-[10px] sm:text-[11px] ml-0.5 uppercase tracking-wide">Baths</span></span>
                        </div>
                      )}
                      {p.sqft !== "—" && (
                        <div className="flex items-center gap-1 sm:gap-1.5 bg-gray-50 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded sm:rounded-md border border-gray-200">
                          <Maximize size={12} className="text-gray-700 sm:w-[15px] sm:h-[15px] w-[11px] h-[11px]" strokeWidth={2} /> 
                          <span className="text-[10px] sm:text-[13px] font-extrabold text-gray-800 tracking-tight">{p.sqft}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Bottom Location (Secondary) */}
                  <div className="mt-2 pt-2 sm:mt-3 sm:pt-3 border-t border-gray-100 flex justify-between items-center">
                    <div className="flex items-center gap-1 sm:gap-1.5 cursor-pointer hover:opacity-80 transition-opacity w-full sm:w-auto overflow-hidden">
                      <MapPin size={12} className="text-[#00a651] sm:w-[15px] sm:h-[15px] w-[11px] h-[11px] shrink-0" strokeWidth={2.5} />
                      <span className="text-[11px] sm:text-[13px] font-bold text-[#00a651] truncate">{p.location}</span>
                    </div>
                    <span className="hidden sm:inline text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-widest hover:text-[#ff0000] transition-colors shrink-0">Details &rarr;</span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default FeaturedProperties;
