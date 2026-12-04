import { motion } from "framer-motion";
import { MapPin, BedDouble, Bath, Maximize, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useProperties } from "@/hooks/useProperties";
import PropertyImageCarousel from "@/components/PropertyImageCarousel";
import SoldOverlay from "@/components/SoldOverlay";
import { formatPriceDisplay } from "@/lib/utils";

const LatestListings = () => {
  const { data: properties = [], isLoading } = useProperties();
  const latest = properties.filter((p) => p.is_recent_listing).slice(0, 9);

  if (isLoading) return null;

  return (
    <section className="py-16 sm:py-24 bg-secondary relative overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="flex items-end justify-between mb-12">
          <div>
            <span className="text-[10px] font-bold text-primary tracking-[0.5em] uppercase border-l-2 border-primary/30 pl-6 block mb-4">
              New On Market
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground tracking-tight uppercase">
              Latest <span className="text-primary italic">Listings</span>
            </h2>
          </div>
          <Link
            to="/properties"
            className="hidden sm:flex items-center gap-2 text-sm font-semibold text-primary hover:gap-3 transition-all"
          >
            View All <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {latest.map((property, i) => (
            <motion.div
              key={property.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <Link
                to={`/property/${property.id}`}
                className="group block h-full p-2.5 sm:p-0 flex flex-row sm:flex-col bg-card rounded-xl sm:overflow-hidden border border-border hover:shadow-xl transition-shadow duration-300 gap-3.5 sm:gap-0"
              >
                <div className={`relative w-[110px] sm:w-full shrink-0 aspect-auto sm:aspect-[4/3] rounded-[16px] sm:rounded-none overflow-hidden border border-border sm:border-0`}>
                  {property.is_sold && <SoldOverlay size="md" tag={property.tag} />}
                  <PropertyImageCarousel
                    images={property.images || []}
                    imgUrl={property.img_url}
                    alt={property.title}
                    className="absolute inset-0 sm:relative sm:inset-auto group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className={`hidden sm:inline-block absolute top-3 left-3 ${property.tag === "For Rent" ? "bg-[#e8a000] shadow-[#e8a000]/40" : "bg-[#ff0000] shadow-[#ff0000]/40"} text-white text-[15px] font-black uppercase tracking-widest px-4 py-1.5 rounded-md shadow-lg z-10 border border-white/20`}>
                    {property.tag.replace("For ", "")}
                  </span>
                </div>

                <div className="py-1 pr-1 sm:p-5 flex-1 flex flex-col justify-center sm:justify-between relative z-0">
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-0.5 sm:mb-2 text-foreground">
                      <h3 className="text-[13px] leading-snug sm:text-sm font-semibold line-clamp-2 sm:line-clamp-1">
                        {property.title}
                      </h3>
                      <div className={`sm:hidden ${property.tag === "For Rent" ? "bg-[#e8a000]/10 text-[#e8a000] border-[#e8a000]/20 shadow-sm" : "bg-[#ff0000]/10 text-[#ff0000] border-[#ff0000]/20 shadow-sm"} px-3 py-1.5 rounded-full text-[13px] font-black uppercase tracking-widest shrink-0 mt-0.5 border`}>
                        {property.tag.replace("For ", "")}
                      </div>
                    </div>
                    <p className="text-[15px] sm:text-lg font-bold text-primary mt-1 mb-1.5 sm:mt-0 sm:mb-1">{formatPriceDisplay(property.price)}</p>
                    
                    <p className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs text-muted-foreground mb-2 sm:mb-4 w-full overflow-hidden">
                      <MapPin size={12} className="text-primary shrink-0 sm:w-[13px] sm:h-[13px]" />
                      <span className="truncate">{property.location}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-[10px] sm:text-xs font-medium text-foreground/60 pt-2 sm:pt-3 border-t border-border mt-1 sm:mt-0">
                    <span className="flex items-center gap-1"><BedDouble size={12} className="sm:w-[14px] sm:h-[14px]" /> <span className="font-bold text-foreground">{property.beds}</span> <span className="hidden sm:inline">Beds</span></span>
                    <span className="flex items-center gap-1"><Bath size={12} className="sm:w-[14px] sm:h-[14px]" /> <span className="font-bold text-foreground">{property.baths}</span> <span className="hidden sm:inline">Baths</span></span>
                    <span className="flex items-center gap-1"><Maximize size={12} className="sm:w-[14px] sm:h-[14px]" /> <span className="font-bold text-foreground tracking-tight">{property.sqft}</span></span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <Link
          to="/properties"
          className="sm:hidden flex items-center justify-center gap-2 mt-8 text-sm font-semibold text-primary"
        >
          View All Properties <ArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
};

export default LatestListings;
