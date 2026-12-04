import { useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

const categories = [
  { value: "all", label: "All Categories" },
  { value: "houses", label: "Houses" },
  { value: "apartments", label: "Apartments" },
  { value: "commercial", label: "Commercial" },
  { value: "lands", label: "Lands" },
];

const salePriceOptions = [
  { value: "1000000", label: "₨ 1M" },
  { value: "5000000", label: "₨ 5M" },
  { value: "10000000", label: "₨ 10M" },
  { value: "25000000", label: "₨ 25M" },
  { value: "50000000", label: "₨ 50M" },
  { value: "100000000", label: "₨ 100M" },
  { value: "250000000", label: "₨ 250M" },
];

const rentPriceOptions = [
  { value: "100000", label: "₨ 100K" },
  { value: "150000", label: "₨ 150K" },
  { value: "200000", label: "₨ 200K" },
  { value: "300000", label: "₨ 300K" },
  { value: "500000", label: "₨ 500K" },
  { value: "750000", label: "₨ 750K" },
  { value: "1000000", label: "₨ 1M" },
];

const selectClass =
  "w-full appearance-none bg-white/[0.08] border border-white/10 rounded-xl text-white/80 pl-4 pr-9 py-3 text-sm font-medium focus:outline-none focus:border-primary/50 cursor-pointer transition-all [&>option]:bg-[#1a1f2e] [&>option]:text-white";

const PropertySearchBar = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState<"buy" | "rent">("buy");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("all");
  const [minPrice, setMinPrice] = useState("any");
  const [maxPrice, setMaxPrice] = useState("any");

  const priceOptions = status === "rent" ? rentPriceOptions : salePriceOptions;

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (city.trim()) params.set("search", city.trim());
    if (category !== "all") params.set("category", category);
    if (minPrice !== "any") params.set("minPrice", minPrice);
    if (maxPrice !== "any") params.set("maxPrice", maxPrice);
    params.set("status", status === "rent" ? "For Rent" : "For Sale");
    navigate(`/properties?${params.toString()}`);
  };

  const TabButton = ({ value, label }: { value: "buy" | "rent"; label: string }) => (
    <button
      onClick={() => setStatus(value)}
      className={`relative px-8 py-3.5 text-base font-black tracking-[0.25em] uppercase transition-all duration-300 ${
        status === value ? "text-primary" : "text-white/40 hover:text-white/70"
      }`}
    >
      {label}
      {status === value && (
        <motion.div
          layoutId="searchTabIndicator"
          className="absolute bottom-0 left-4 right-4 h-[3px] bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary)/0.5)]"
        />
      )}
    </button>
  );

  const SelectDropdown = ({
    value,
    onChange,
    placeholder,
    options,
  }: {
    value: string;
    onChange: (v: string) => void;
    placeholder: string;
    options: { value: string; label: string }[];
  }) => (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={selectClass}
      >
        <option value="any" className="bg-foreground text-white">{placeholder}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-foreground text-white">{o.label}</option>
        ))}
      </select>
      <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" />
    </div>
  );

  return (
    <section className="relative z-30 -mt-8">
      <div className="container mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="max-w-5xl mx-auto"
        >
          {/* ── DESKTOP: compact horizontal bar ── */}
          <div className="hidden lg:block bg-[#0a1128]/95 backdrop-blur-2xl rounded-2xl shadow-[0_25px_60px_-15px_rgba(232,160,0,0.35)] border-[2.5px] border-primary/90 overflow-hidden ring-1 ring-white/5">
            {/* Tabs row */}
            <div className="flex items-center border-b border-white/10 px-2">
              <TabButton value="buy" label="Sale" />
              <div className="w-px h-4 bg-white/15" />
              <TabButton value="rent" label="Rent" />
            </div>

            {/* Single-row filters */}
            <div className="flex items-center gap-2.5 p-3">
              {/* City */}
              <div className="flex-1 relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  placeholder="Search city, area..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="w-full bg-white/[0.08] border border-white/10 rounded-xl text-white pl-10 pr-3 py-3 text-sm font-medium placeholder:text-white/40 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                />
              </div>

              {/* Category */}
              <div className="w-[160px]">
                <SelectDropdown value={category} onChange={setCategory} placeholder="All Categories" options={categories.filter(c => c.value !== "all")} />
              </div>

              {/* Min Price */}
              <div className="w-[130px]">
                <SelectDropdown value={minPrice} onChange={setMinPrice} placeholder="Min Price" options={priceOptions} />
              </div>

              {/* Max Price */}
              <div className="w-[130px]">
                <SelectDropdown value={maxPrice} onChange={setMaxPrice} placeholder="Max Price" options={priceOptions} />
              </div>

              {/* Search */}
              <Button
                onClick={handleSearch}
                className="rounded-xl font-bold uppercase tracking-widest text-[10px] px-6 py-3 h-auto relative overflow-hidden group shadow-[0_0_20px_rgba(232,160,0,0.25)]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[hsl(42,90%,55%)] to-[hsl(42,90%,45%)] transition-transform duration-500 group-hover:scale-105" />
                <span className="relative z-10 text-primary-foreground flex items-center gap-1.5">
                  <Search size={14} /> Search
                </span>
              </Button>
            </div>
          </div>

          {/* ── MOBILE: stacked vertical layout ── */}
          <div className="lg:hidden bg-[#0a1128]/95 backdrop-blur-2xl rounded-2xl shadow-[0_25px_60px_-15px_rgba(232,160,0,0.35)] border-[2.5px] border-primary/90 overflow-hidden ring-1 ring-white/5">
            <div className="flex items-center border-b border-white/10 px-2">
              <TabButton value="buy" label="Sale" />
              <div className="w-px h-4 bg-white/15" />
              <TabButton value="rent" label="Rent" />
            </div>

            <div className="p-4 space-y-3">
              <div className="relative">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="text"
                  placeholder="Search city, area or neighborhood..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="w-full bg-white/[0.08] border border-white/10 rounded-xl text-white pl-10 pr-4 py-3.5 text-sm font-medium placeholder:text-white/40 focus:outline-none focus:border-primary/50 transition-all"
                />
              </div>

              <SelectDropdown value={category} onChange={setCategory} placeholder="All Categories" options={categories.filter(c => c.value !== "all")} />

              <div className="grid grid-cols-2 gap-3">
                <SelectDropdown value={minPrice} onChange={setMinPrice} placeholder="Min Price" options={priceOptions} />
                <SelectDropdown value={maxPrice} onChange={setMaxPrice} placeholder="Max Price" options={priceOptions} />
              </div>

              <Button
                onClick={handleSearch}
                className="w-full rounded-xl font-bold uppercase tracking-widest text-xs py-3.5 h-auto relative overflow-hidden group shadow-[0_0_20px_rgba(232,160,0,0.25)]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[hsl(42,90%,55%)] to-[hsl(42,90%,45%)] transition-transform duration-500 group-hover:scale-105" />
                <span className="relative z-10 text-primary-foreground flex items-center gap-2">
                  <Search size={16} /> Search
                </span>
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default PropertySearchBar;
