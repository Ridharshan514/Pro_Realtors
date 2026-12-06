import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { 
  Bed, Bath, Maximize, MapPin, ArrowLeft, Phone, Mail, Share2, 
  CheckCircle2, ChevronLeft, ChevronRight, Layers, LandPlot, Video 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useProperties } from "@/hooks/useProperties";
import PageLayout from "@/components/PageLayout";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { formatPriceDisplay, isSafeHttpUrl } from "@/lib/utils";
import { useNavigate } from "react-router-dom";
import placeholderImg from "/placeholder.svg";
import SoldOverlay from "@/components/SoldOverlay";

/** Parse a raw description string into structured sections */
function parseDescription(raw: string) {
  // Split by common emoji/bullet markers or newlines
  const lines = raw
    .split(/\n|(?=✅)|(?=🔰)|(?=💠)|(?=📌)|(?=🏡)|(?=🏠)|(?=📲)|(?=📍)|(?=💰)|(?=🔥)|(?=☑️)|(?=•)|(?=➡️)/)
    .map((l) => l.trim())
    .filter(Boolean);

  const sections: { heading?: string; items: string[] }[] = [];
  let current: { heading?: string; items: string[] } = { items: [] };

  for (const line of lines) {
    // Detect section headings (lines ending with colon, bold markers, or ALL CAPS short lines)
    const isHeading =
      /^(property features|rental details|common facilities|key features|highlights|amenities|details|specifications|price)/i.test(line) ||
      (line.endsWith(":") && line.length < 60);

    if (isHeading) {
      if (current.items.length > 0 || current.heading) sections.push(current);
      current = { heading: line.replace(/:$/, ""), items: [] };
    } else {
      current.items.push(line);
    }
  }
  if (current.items.length > 0 || current.heading) sections.push(current);
  return sections;
}

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: allProperties = [], isLoading } = useProperties();
  const property = allProperties.find((p) => p.id === id);

  // Image gallery state
  const allImages = property
    ? [...(property.images?.length ? property.images : []), ...(property.img_url ? [property.img_url] : [])].filter(Boolean)
    : [];
  const galleryImages = allImages.length > 0 ? [...new Set(allImages)] : [placeholderImg];

  const [currentImg, setCurrentImg] = useState(0);

  // Reset image index on property change
  useEffect(() => { setCurrentImg(0); }, [id]);

  const nextImg = () => setCurrentImg((i) => (i + 1) % galleryImages.length);
  const prevImg = () => setCurrentImg((i) => (i - 1 + galleryImages.length) % galleryImages.length);

  if (isLoading) {
    return (
      <PageLayout>
        <div className="container mx-auto px-6 py-40 text-center">
          <p className="text-muted-foreground">Loading property...</p>
        </div>
      </PageLayout>
    );
  }

  if (!property) {
    return (
      <PageLayout>
        <div className="container mx-auto px-6 py-40 text-center">
          <h1 className="text-3xl font-bold mb-6">Property Not Found</h1>
          <Link to="/properties"><Button variant="outline">Back to All Properties</Button></Link>
        </div>
      </PageLayout>
    );
  }

  const descriptionSections = property.description ? parseDescription(property.description) : [];

  return (
    <PageLayout>
      <SEOHead
        title={`${property.title} — ${property.location} | Pro Realtors`}
        description={`${property.tag} ${property.category} in ${property.location}. ${property.beds} beds, ${property.baths} baths, ${property.sqft}. Price: ${property.price}. View details on Pro Realtors Sri Lanka.`}
        canonical={`/property/${property.id}`}
        ogImage={property.images?.[0] || property.img_url || undefined}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "RealEstateListing",
          name: property.title,
          description: property.description || `${property.category} for ${property.tag} in ${property.location}`,
          url: `https://prorealtors.lk/property/${property.id}`,
          image: property.images?.[0] || property.img_url,
          offers: {
            "@type": "Offer",
            price: property.price_value,
            priceCurrency: "LKR",
          },
          address: {
            "@type": "PostalAddress",
            addressLocality: property.location,
            addressCountry: "LK",
          },
        }}
      />
      {/* Hero */}
      {/* Full-width image on mobile */}
      <section className="relative pt-20 sm:pt-24 pb-0 bg-white overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <Link to="/properties" className="inline-flex items-center gap-2 text-foreground/50 hover:text-primary transition-colors mb-4 sm:mb-8 font-bold text-xs uppercase tracking-widest">
            <ArrowLeft size={16} /> Back to Properties
          </Link>
        </div>

        {/* Image Gallery - full width on mobile */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative sm:container sm:mx-auto sm:px-6">
          <div className={`relative aspect-[3/2] sm:aspect-[4/3] lg:aspect-[2.4/1] lg:max-h-[500px] sm:rounded-2xl overflow-hidden border-y sm:border border-muted shadow-lg bg-gray-100`}>
            {property.is_sold && <SoldOverlay size="lg" tag={property.tag} />}
            <AnimatePresence mode="wait">
              <motion.img
                key={currentImg}
                src={galleryImages[currentImg]}
                alt={`${property.title} - Image ${currentImg + 1}`}
                className="w-full h-full object-cover"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
              />
            </AnimatePresence>
            <div className={`absolute top-4 left-4 sm:top-6 sm:left-6 z-10 ${property.tag === "For Rent" ? "bg-[#e8a000] shadow-[#e8a000]/40" : "bg-[#ff0000] shadow-[#ff0000]/40"} text-white px-6 py-3 rounded-lg text-[18px] font-black tracking-[0.2em] uppercase shadow-2xl border border-white/20`}>
              {property.tag.replace("For ", "")}
            </div>
            {galleryImages.length > 1 && (
              <>
                <button onClick={prevImg} className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center hover:bg-white transition-colors">
                  <ChevronLeft size={20} />
                </button>
                <button onClick={nextImg} className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/90 shadow-lg flex items-center justify-center hover:bg-white transition-colors">
                  <ChevronRight size={20} />
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-black/60 text-white px-3 py-1 rounded-full text-xs font-bold">
                  {currentImg + 1} / {galleryImages.length}
                </div>
              </>
            )}
          </div>

          {/* Thumbnail strip */}
          {galleryImages.length > 1 && (
            <div className="flex gap-2 mt-3 px-4 sm:px-0 overflow-x-auto pb-1 no-scrollbar">
              {galleryImages.map((img, idx) => (
                <button key={idx} onClick={() => setCurrentImg(idx)}
                  className={`w-14 h-10 sm:w-16 sm:h-12 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${currentImg === idx ? "border-amber-500 shadow-md" : "border-transparent opacity-60 hover:opacity-100"}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).parentElement!.style.display = 'none'; }} />
                </button>
              ))}
            </div>
          )}
        </motion.div>

        {/* Details section */}
        <div className="container mx-auto px-4 sm:px-6 relative z-10 mt-6 sm:mt-10 mb-10 sm:mb-16">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col">
            <span className="text-[10px] font-bold text-amber-500 tracking-[0.3em] sm:tracking-[0.5em] uppercase border-l-2 border-amber-500/30 pl-4 sm:pl-6 block mb-4 sm:mb-6">
              Listing Details
            </span>
            <h1 className="text-xl sm:text-3xl lg:text-5xl font-bold text-foreground leading-tight tracking-tight uppercase mb-3 sm:mb-4 break-words">
              {property.title}
            </h1>

            {/* Location */}
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6 bg-emerald-50 border border-emerald-200 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 min-w-0">
              <MapPin size={18} className="text-emerald-600 shrink-0" strokeWidth={2.5} />
              <span className="text-sm sm:text-xl font-extrabold text-emerald-700 tracking-tight truncate">{property.location}</span>
            </div>

            {/* Price */}
            <div className="text-2xl sm:text-4xl font-extrabold mb-5 sm:mb-8 tracking-tight"
              style={{ background: "linear-gradient(135deg, #e8a000, #c8820a)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}
            >
              {formatPriceDisplay(property.price)}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 sm:gap-6 py-5 sm:py-8 border-y border-muted mb-6 sm:mb-10 text-[10px] sm:text-[11px] font-bold text-foreground/40 uppercase tracking-widest">
              <div className="flex flex-col gap-1.5 sm:gap-2">
                <span className="flex items-center gap-1.5 sm:gap-2 text-foreground text-xs sm:text-sm"><Bed className="w-4 h-4" /> Beds</span>
                <span className="text-base sm:text-lg text-foreground">{property.beds || "—"}</span>
              </div>
              <div className="flex flex-col gap-1.5 sm:gap-2">
                <span className="flex items-center gap-1.5 sm:gap-2 text-foreground text-xs sm:text-sm"><Bath className="w-4 h-4" /> Baths</span>
                <span className="text-base sm:text-lg text-foreground">{property.baths || "—"}</span>
              </div>
              <div className="flex flex-col gap-1.5 sm:gap-2">
                <span className="flex items-center gap-1.5 sm:gap-2 text-foreground text-xs sm:text-sm"><Maximize className="w-4 h-4" /> Area</span>
                <span className="text-base sm:text-lg text-foreground">{property.sqft} <span className="text-[10px]">SqFt</span></span>
              </div>
              {property.floors && (
                <div className="flex flex-col gap-1.5 sm:gap-2">
                  <span className="flex items-center gap-1.5 sm:gap-2 text-foreground text-xs sm:text-sm"><Layers className="w-4 h-4" /> Floors</span>
                  <span className="text-base sm:text-lg text-foreground">{property.floors}</span>
                </div>
              )}
              {property.land_size && (
                <div className="flex flex-col gap-1.5 sm:gap-2">
                  <span className="flex items-center gap-1.5 sm:gap-2 text-foreground text-xs sm:text-sm"><LandPlot className="w-4 h-4" /> Land</span>
                  <span className="text-base sm:text-lg text-foreground">{property.land_size}</span>
                </div>
              )}
            </div>

            {/* Action buttons - full width on mobile */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Button 
                onClick={() => navigate(`/inquire/${id}`)}
                className="text-[#1a1200] px-10 py-4 sm:py-6 rounded-xl font-bold uppercase tracking-widest text-xs h-auto w-full sm:w-auto relative overflow-hidden group shadow-[0_0_30px_rgba(232,160,0,0.3)] border-none"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#f5c518] to-[#e8a000] rotate-180 transition-transform duration-500 group-hover:scale-105" />
                <span className="relative z-10 block">Inquire Now</span>
              </Button>
              {isSafeHttpUrl(property.video_url) && (
                <a href={property.video_url!} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="px-6 py-4 sm:py-6 rounded-xl font-bold uppercase tracking-widest text-xs h-auto w-full sm:w-auto border-red-500/30 text-red-600 hover:bg-red-50 hover:border-red-500 transition-all gap-2">
                    <Video size={18} /> Watch Video
                  </Button>
                </a>
              )}
              <div className="flex gap-2 justify-center sm:justify-start">
                <Button variant="outline" size="icon" className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-muted hover:border-primary hover:text-primary transition-all"><Phone size={18} /></Button>
                <Button variant="outline" size="icon" className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-muted hover:border-primary hover:text-primary transition-all"><Mail size={18} /></Button>
                <Button variant="outline" size="icon" className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl border-muted hover:border-primary hover:text-primary transition-all"><Share2 size={18} /></Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Description & Features */}
      <section className="py-20 bg-secondary section-grey">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-16">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold text-foreground uppercase tracking-tight mb-8">Description</h2>
              <div className="bg-white p-8 sm:p-10 rounded-2xl border border-muted shadow-sm">
                {descriptionSections.length > 0 ? (
                  <div className="space-y-6">
                    {descriptionSections.map((section, sIdx) => (
                      <div key={sIdx}>
                        {section.heading && (
                          <h3 className="text-lg font-bold text-foreground mb-3 flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            {section.heading}
                          </h3>
                        )}
                        <ul className={`space-y-2 ${section.heading ? "pl-4" : ""}`}>
                          {section.items.map((item, iIdx) => (
                            <li key={iIdx} className="text-foreground/70 leading-relaxed text-[15px] flex items-start gap-2">
                              {(item.startsWith("✅") || item.startsWith("🔰") || item.startsWith("💠") || item.startsWith("•")) ? (
                                <>
                                  <span className="shrink-0 mt-0.5">{item.slice(0, 2)}</span>
                                  <span>{item.slice(2).trim()}</span>
                                </>
                              ) : (
                                <span>{item}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-foreground/70 leading-relaxed text-lg">
                    No description available for this property.
                  </p>
                )}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-foreground uppercase tracking-tight mb-8">Key Features</h2>
              <div className="bg-white p-10 rounded-2xl border border-muted shadow-sm">
                <div className="space-y-4">
                  {(property.features || []).map((feature, idx) => (
                    <div key={idx} className="flex items-center gap-3 text-sm font-bold text-foreground/70 uppercase tracking-widest">
                      <CheckCircle2 size={18} className="text-primary shrink-0" />
                      {feature}
                    </div>
                  ))}
                  {(!property.features || property.features.length === 0) && (
                    <p className="text-foreground/40 text-sm font-bold uppercase">Standard features included.</p>
                  )}
                </div>
              </div>

              <div className="mt-8 bg-[#0d1117] text-white p-10 rounded-2xl shadow-xl relative overflow-hidden group border border-white/5">
                <div className="relative z-10">
                  <h3 className="text-xl font-bold mb-4 uppercase tracking-tight">Need more info?</h3>
                  <p className="text-white/60 text-sm mb-8 leading-relaxed">Our property experts are available 24/7 to provide detailed assistance and site visits.</p>
                  <Button className="w-full text-[#1a1200] font-bold uppercase tracking-widest text-xs h-12 relative overflow-hidden group/btn border-none shadow-[0_0_20px_rgba(232,160,0,0.2)]">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#f5c518] to-[#e8a000] rotate-180 transition-transform duration-500 group-hover/btn:scale-105" />
                    <span className="relative z-10 block">Schedule a Visit</span>
                  </Button>
                </div>
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl transition-transform duration-500 group-hover:scale-150" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default PropertyDetails;
