import { useState, useEffect, useMemo } from "react";
import { Bed, Bath, Maximize, MapPin, Search, Home, Building2, Store, TreePine, ChevronLeft, ChevronRight, Phone } from "lucide-react";
import { motion } from "framer-motion";
import { Link, useSearchParams } from "react-router-dom";
import { useProperties, Category } from "@/hooks/useProperties";
import PageLayout from "@/components/PageLayout";
import SEOHead from "@/components/SEOHead";
import PropertyImageCarousel from "@/components/PropertyImageCarousel";
import SoldOverlay from "@/components/SoldOverlay";
import { formatPriceDisplay } from "@/lib/utils";

const ITEMS_PER_PAGE = 18;

const normalizeSearchText = (value: string | null | undefined) =>
  (value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const Properties = () => {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<Category>((searchParams.get("category") as Category) || "all");
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "any");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "any");
  const [status, setStatus] = useState(searchParams.get("status")?.toLowerCase() || "all");
  const [beds, setBeds] = useState("any");
  const [currentPage, setCurrentPage] = useState(1);

  const { data: allProperties = [], isLoading } = useProperties();

  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");
    setActiveTab((searchParams.get("category") as Category) || "all");
    setMinPrice(searchParams.get("minPrice") || "any");
    setMaxPrice(searchParams.get("maxPrice") || "any");
    setStatus(searchParams.get("status")?.toLowerCase() || "all");
  }, [searchParams]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, searchQuery, minPrice, maxPrice, status, beds]);

  const filtered = useMemo(() => allProperties.filter((p) => {
    const matchesCategory = activeTab === "all" || p.category === activeTab;
    const q = normalizeSearchText(searchQuery);
    const title = normalizeSearchText(p.title);
    const location = normalizeSearchText(p.location);
    const description = normalizeSearchText(p.description);
    const matchesSearch = q === "" ||
      title.includes(q) ||
      location.includes(q) ||
      description.includes(q);
    const matchesMinPrice = minPrice === "any" || p.price_value >= parseInt(minPrice);
    const matchesMaxPrice = maxPrice === "any" || p.price_value <= parseInt(maxPrice);
    const matchesStatus = status === "all" || p.tag.toLowerCase() === status.toLowerCase();
    const matchesBeds = beds === "any" || p.beds >= parseInt(beds);
    return matchesCategory && matchesSearch && matchesMinPrice && matchesMaxPrice && matchesStatus && matchesBeds;
  }), [allProperties, activeTab, searchQuery, minPrice, maxPrice, status, beds]);

  const salePriceOpts = [
    { v: "5000000", l: "5 Million" },
    { v: "10000000", l: "10 Million" },
    { v: "25000000", l: "25 Million" },
    { v: "50000000", l: "50 Million" },
    { v: "100000000", l: "100 Million" },
    { v: "250000000", l: "250 Million" },
  ];
  const rentPriceOpts = [
    { v: "100000", l: "Rs. 100K" },
    { v: "150000", l: "Rs. 150K" },
    { v: "200000", l: "Rs. 200K" },
    { v: "300000", l: "Rs. 300K" },
    { v: "500000", l: "Rs. 500K" },
    { v: "750000", l: "Rs. 750K" },
    { v: "1000000", l: "Rs. 1M" },
  ];
  const priceOpts = status === "for rent" ? rentPriceOpts : salePriceOpts;

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedProperties = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  return (
    <PageLayout>
      <SEOHead
        title="Properties for Sale & Rent in Sri Lanka | Pro Realtors"
        description="Browse 470+ verified properties for sale and rent across Colombo, Sri Lanka. Houses, apartments, land and commercial spaces from Pro Realtors."
        canonical="/properties"
      />
      {/* Hero Banner */}
      <section className="relative pt-24 pb-12 bg-white border-b border-muted">
        <div className="container mx-auto px-6 relative z-10 text-center">
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] font-bold text-amber-500 tracking-[0.3em] uppercase mb-4 block">
            Real Estate Portfolio
          </motion.span>
          <h1 className="text-4xl sm:text-5xl lg:text-5xl font-extrabold text-foreground tracking-tight leading-tight">
            Properties for Sale & Rent in Sri Lanka
          </h1>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-muted-foreground mt-4 max-w-2xl mx-auto text-base font-medium">
            A curated selection of exceptional properties, professionally verified for you.
          </motion.p>
        </div>
      </section>

      {/* Filter Interface */}
      <section className="relative -mt-8 pb-12 z-20">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="max-w-6xl mx-auto">
            {/* Category Tabs */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="flex bg-white rounded-t-2xl shadow-[0_-4px_20px_rgba(0,0,0,0.02)] overflow-x-auto no-scrollbar scroll-smooth">
              {[
                { label: "All Properties", value: "all", icon: <Search size={20} /> },
                { label: "House", value: "houses", icon: <Home size={20} /> },
                { label: "Apartments", value: "apartments", icon: <Building2 size={20} /> },
                { label: "Commercial", value: "commercial", icon: <Store size={20} /> },
                { label: "Lands", value: "lands", icon: <TreePine size={20} /> },
              ].map((tab) => (
                <button key={tab.value} onClick={() => setActiveTab(tab.value as Category)}
                  className={`flex flex-col items-center justify-center min-w-[120px] md:min-w-[140px] py-4 px-2 gap-2 transition-all duration-300 border-b-4 ${activeTab === tab.value ? "bg-[#ff385c] text-white border-[#ff385c]" : "bg-white text-gray-500 border-transparent hover:bg-gray-50 hover:text-gray-900"}`}
                >
                  {tab.icon}
                  <span className="text-sm font-bold tracking-wide">{tab.label}</span>
                </button>
              ))}
            </motion.div>

            {/* Filter Bar */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white rounded-b-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.08)] p-4 space-y-3">
              {/* Prominent search input — own row */}
              <div className="relative w-full">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Type to search by property name, location or city (e.g. Trizen, Battaramulla)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-gray-50 border-2 border-gray-200 focus:border-[#00a651] focus:bg-white outline-none rounded-xl pl-12 pr-28 py-3.5 text-[15px] text-gray-900 placeholder:text-gray-400 font-medium transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-500 hover:text-gray-900 px-2 py-1"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="flex w-full md:w-auto p-1 bg-gray-100 rounded-lg">
                 {[{ l: "Sale", v: "for sale" }, { l: "Rent", v: "for rent" }, { l: "Any", v: "all" }].map((s) => (
                  <button key={s.v} onClick={() => setStatus(s.v)}
                    className={`flex-1 md:w-24 py-2.5 rounded-md text-sm font-bold transition-all ${status === s.v ? "bg-white shadow text-gray-900" : "text-gray-500 hover:text-gray-700"}`}
                  >{s.l}</button>
                ))}
              </div>
              <div className="hidden md:block w-px h-10 bg-gray-200" />
              <div className="w-full md:w-auto flex items-center gap-2 border border-gray-200 md:border-none rounded-lg md:rounded-none py-2 md:py-0 px-2 md:px-0">
                <span className="text-gray-400 font-bold ml-2 md:ml-0 text-sm">Min</span>
                <select value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="w-full bg-transparent outline-none text-gray-900 font-medium cursor-pointer">
                  <option value="any">Any</option>
                  {priceOpts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
                </select>
              </div>
              <div className="w-full md:w-auto flex items-center gap-2 border border-gray-200 md:border-none rounded-lg md:rounded-none py-2 md:py-0 px-2 md:px-0">
                <span className="text-gray-400 font-bold ml-2 md:ml-0 text-sm">Max</span>
                <select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="w-full bg-transparent outline-none text-gray-900 font-medium cursor-pointer">
                  <option value="any">Any</option>
                  {priceOpts.map((o) => <option key={o.v} value={o.v}>{o.l}</option>)}
                </select>
              </div>
              <div className="w-full md:w-auto flex items-center gap-2 border border-gray-200 md:border-none rounded-lg md:rounded-none py-2 md:py-0 px-2 md:px-0">
                <Bed size={16} className="text-gray-400 ml-2 md:ml-0" />
                <select value={beds} onChange={(e) => setBeds(e.target.value)} className="w-full bg-transparent outline-none text-gray-900 font-medium cursor-pointer">
                  <option value="any">Beds</option>
                  <option value="1">1+</option>
                  <option value="2">2+</option>
                  <option value="3">3+</option>
                  <option value="4">4+</option>
                  <option value="5">5+</option>
                </select>
              </div>
              <button
                type="button"
                onClick={() => setSearchQuery((current) => current.trim())}
                className="w-full md:w-auto bg-[#00a651] hover:bg-[#008c44] text-white px-8 py-3.5 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors shadow-lg shadow-[#00a651]/20 mt-2 md:mt-0 whitespace-nowrap"
              >
                <Search size={18} />
                Find Properties
              </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Properties Grid */}
      <section className="py-8 md:py-12 bg-[#f9fafb]">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">
              {activeTab === 'all' ? 'All Properties' : `Available ${activeTab}`}
            </h2>
            <span className="text-sm font-medium text-gray-500">{filtered.length} Properties found</span>
          </div>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                  <div className="aspect-[16/10] bg-gray-200" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-6 bg-gray-200 rounded w-1/2" />
                    <div className="flex gap-2"><div className="h-6 bg-gray-200 rounded w-16" /><div className="h-6 bg-gray-200 rounded w-16" /></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {paginatedProperties.map((p, i) => (
                <motion.div key={p.id} layout initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.03, duration: 0.3 }}
                  className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.08)] hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.12)] transition-all duration-300 flex flex-col"
                >
                  <Link to={`/property/${p.id}`} className="block h-full p-2.5 sm:p-0 flex flex-row sm:flex-col gap-3.5 sm:gap-0 group-hover:-translate-y-1 transition-transform duration-300">
                    <div className={`relative w-[110px] sm:w-full shrink-0 aspect-auto sm:aspect-[16/10] rounded-[18px] sm:rounded-none overflow-hidden bg-gray-100 border border-border sm:border-0 shadow-sm sm:shadow-none`}>
                      {p.is_sold && <SoldOverlay size="md" tag={p.tag} />}
                      <PropertyImageCarousel images={p.images || []} imgUrl={p.img_url} alt={p.title} className="absolute inset-0 sm:relative sm:inset-auto transition-transform duration-700 group-hover:scale-105" />
                      <div className="absolute top-1.5 left-1.5 sm:top-2 sm:left-2 z-10 bg-white/90 backdrop-blur-sm text-gray-900 px-1.5 py-0.5 rounded shadow-sm text-[9px] font-bold flex items-center gap-1 sm:px-2.5 sm:py-1 sm:text-[11px] sm:gap-1.5">
                        {p.category === "houses" ? <Home size={11} className="text-gray-900 sm:w-[13px] sm:h-[13px]" /> : p.category === "apartments" ? <Building2 size={11} className="text-gray-900 sm:w-[13px] sm:h-[13px]" /> : p.category === "commercial" ? <Store size={11} className="text-gray-900 sm:w-[13px] sm:h-[13px]" /> : <TreePine size={11} className="text-gray-900 sm:w-[13px] sm:h-[13px]" />}
                        <span className="hidden sm:inline capitalize">{p.category}</span>
                      </div>
                      <div className="hidden sm:flex absolute top-2 right-2 z-10 flex-col items-end gap-1.5">
                        <div className={`${p.tag === "For Rent" ? "bg-[#e8a000] shadow-[#e8a000]/40" : "bg-[#ff0000] shadow-[#ff0000]/40"} text-white px-4 py-1.5 rounded-md shadow-lg text-[15px] font-black uppercase tracking-widest border border-white/20`}>
                          {p.tag.replace("For ", "")}
                        </div>
                      </div>
                      <div className="hidden sm:block absolute bottom-0 left-0 right-0 w-full bg-gradient-to-t from-black/90 via-black/50 to-transparent pt-12 pb-3 px-4 z-10">
                        <div className="flex items-center gap-2 text-white">
                           <MapPin size={20} className="text-white shrink-0" strokeWidth={2.5} />
                          <span className="text-[18px] md:text-[20px] font-extrabold truncate tracking-wide drop-shadow-lg">{p.location}</span>
                        </div>
                      </div>
                    </div>

                    <div className="py-1 pr-1 sm:p-3.5 md:p-4 flex-1 flex flex-col justify-center sm:justify-between bg-white z-0 relative">
                      <div>
                        <div className="flex justify-between items-start gap-2 mb-0.5 sm:mb-0">
                          <h3 className="text-[14px] leading-snug sm:text-[15px] md:text-[16px] font-bold text-gray-900 sm:leading-tight line-clamp-2">{p.title}</h3>
                          <div className={`sm:hidden ${p.tag === "For Rent" ? "bg-blue-600/10 text-blue-600 border-blue-600/20 shadow-sm" : "bg-[#ff0000]/10 text-[#ff0000] border-[#ff0000]/20 shadow-sm"} px-3 py-1.5 rounded-full text-[13px] font-black uppercase tracking-widest shrink-0 mt-0.5 border`}>
                            {p.tag.replace("For ", "")}
                          </div>
                        </div>
                        <p className="text-[15px] sm:text-[19px] md:text-[21px] font-black text-[#ff0000] mt-1 mb-1.5 sm:mt-1.5 sm:mb-2.5 tracking-tight">
                          {formatPriceDisplay(p.price)}
                        </p>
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
                      <div className="mt-2 pt-2 sm:mt-3 sm:pt-3 border-t border-gray-100 flex justify-between items-center">
                        <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto overflow-hidden bg-emerald-50 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 border border-emerald-100">
                          <MapPin size={14} className="text-emerald-600 sm:w-[18px] sm:h-[18px] w-[13px] h-[13px] shrink-0" strokeWidth={2.5} />
                          <span className="text-[13px] sm:text-[16px] font-extrabold text-emerald-700 truncate tracking-tight">{p.location}</span>
                        </div>
                        <span className="hidden sm:inline text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-widest hover:text-[#ff0000] transition-colors shrink-0 ml-2">Details &rarr;</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}

          {filtered.length === 0 && !isLoading && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-gray-500 text-lg py-20">
              No properties found matching your criteria.
            </motion.p>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12">
              <button onClick={() => { setCurrentPage((p) => Math.max(1, p - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }} disabled={currentPage === 1}
                className="p-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronLeft size={18} />
              </button>
              {getPageNumbers().map((page, idx) =>
                typeof page === "string" ? (
                  <span key={`dots-${idx}`} className="px-2 text-gray-400">…</span>
                ) : (
                  <button key={page} onClick={() => { setCurrentPage(page); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    className={`w-10 h-10 rounded-lg font-bold text-sm transition-all ${currentPage === page ? "bg-[#ff385c] text-white shadow-lg shadow-[#ff385c]/20" : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"}`}
                  >{page}</button>
                )
              )}
              <button onClick={() => { setCurrentPage((p) => Math.min(totalPages, p + 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }} disabled={currentPage === totalPages}
                className="p-2.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      </section>
    </PageLayout>
  );
};

export default Properties;
