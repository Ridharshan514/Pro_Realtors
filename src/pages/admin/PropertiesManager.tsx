import { useState, useRef, useEffect } from "react";
import { Plus, Search, Edit2, Trash2, X, ChevronLeft, ChevronRight, Save, Star, Clock, Upload, Image as ImageIcon, GripVertical, Ban, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useProperties } from "@/hooks/useProperties";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { formatPriceDisplay } from "@/lib/utils";
import placeholderImg from "/placeholder.svg";

const ITEMS_PER_PAGE = 20;

const colomboAreas = [
  "Colombo 1", "Colombo 2", "Colombo 3", "Colombo 4", "Colombo 5",
  "Colombo 6", "Colombo 7", "Colombo 8", "Colombo 9", "Colombo 10",
  "Colombo 11", "Colombo 12", "Colombo 13", "Colombo 14", "Colombo 15",
  "Bambalapitiya", "Bloemendhal", "Borella", "Cinnamon Gardens", "Dematagoda",
  "Fort (Colombo)", "Grandpass", "Havelock Town", "Hulftsdorp", "Kirulapone",
  "Kirulapone North", "Kollupitiya", "Kotahena", "Kohuwala", "Kotte",
  "Ethul Kotte", "Pitakotte", "Sri Jayawardenepura Kotte", "Madampitiya",
  "Maligawatta", "Maradana", "Mattakkuliya", "Modara", "Narahenpita",
  "Pamankada", "Panchikawatte", "Pettah", "Slave Island", "Union Place",
  "Wellawatte", "Nawala", "Nugegoda", "Rajagiriya", "Welikada", "Dehiwala",
  "Kalubowila", "Mount-Lavinia", "Ratmalana", "Angoda", "Battaramulla",
  "Gothatuwa", "Homagama", "Ja-Ela", "Kaduwela", "Kelaniya", "Kolonnawa",
  "Koswatte", "Kotikawatta", "Kottawa", "Maharagama", "Malabe", "Moratuwa",
  "Mulleriyawa", "Pannipitiya", "Pelawatta", "Peliyagoda", "Piliyandala", "Ragama",
  "Athurugiriya", "Kahathuduwa", "Hokandara", "Boralesgamuwa", "Thalahena", "Mattegoda", "Polgasovita", "Korathota",
  "Thalawathugoda", "Wattala", "Wickramasinghapura",
];

const sriLankaDistricts = [
  "Colombo", "Gampaha", "Kalutara", "Kandy", "Matale", "Nuwara Eliya",
  "Galle", "Matara", "Hambantota", "Jaffna", "Kilinochchi", "Mannar",
  "Mullaitivu", "Vavuniya", "Batticaloa", "Ampara", "Trincomalee",
  "Kurunegala", "Puttalam", "Anuradhapura", "Polonnaruwa", "Badulla",
  "Monaragala", "Ratnapura", "Kegalle",
];

const AMENITY_OPTIONS = [
  "24 Hour Security", "Allocated Car Park", "Backup Generator", "Badminton Court",
  "BBQ Area", "Bicycle Paths", "Business Centre", "Café & Restaurant", "Car Wash Bay",
  "Club House", "Coffee Shop", "Elevator", "Fully Equipped Gym", "Function Room",
  "Garbage Collection", "Gated Community", "Gymnasium", "Infinity Pool",
  "Intercom Facility", "Jogging Track", "Kids Play Area", "Library", "Lounge",
  "Luxury Specs", "Meditation Garden", "Mini Mart", "Overhead Water Storage",
  "Poolside Lounge", "Rooftop", "Rooftop Area", "Rooftop Garden",
  "Rooftop Swimming Pool", "Rooftop Terrace", "Sauna", "Squash Court",
  "Standby Generator", "Swimming Pool", "Tennis Court", "Theatre",
  "Waste Disposal", "Yoga", "Yoga Deck",
];

const RENT_PREFIX = "RENT:";
const AMEN_PREFIX = "AMEN:";

// Formal title-case formatter: capitalises words but keeps small joining words lowercase (unless first/last)
const SMALL_WORDS = new Set(["a","an","and","as","at","but","by","for","in","of","on","or","the","to","vs","via","with","near"]);
const formatPropertyTitle = (raw: string): string => {
  if (!raw) return raw;
  // Collapse extra spaces but preserve a single trailing space so user can keep typing
  const trailingSpace = /\s$/.test(raw);
  const cleaned = raw.replace(/\s+/g, " ").trimStart();
  const words = cleaned.split(" ");
  const last = words.length - 1;
  const out = words.map((w, i) => {
    if (!w) return w;
    // Preserve all-caps acronyms of 2-4 letters (e.g. BOI, UK)
    if (/^[A-Z]{2,4}$/.test(w)) return w;
    const lower = w.toLowerCase();
    // Keep small words lowercase unless first or last
    if (i !== 0 && i !== last && SMALL_WORDS.has(lower.replace(/[^a-z]/g, ""))) return lower;
    // Capitalise after hyphens/slashes too (e.g. Two-Bedroom)
    return lower.replace(/(^|[\s\-/(])([a-z])/g, (_, p, c) => p + c.toUpperCase());
  }).join(" ");
  return trailingSpace ? out + " " : out;
};

const emptyForm = {
  title: "", location: "", price: "", price_value: "",
  category: "apartment", beds: "", baths: "", sqft: "",
  tag: "For Sale", description: "", img_url: "", images: [] as string[],
  is_featured: false, is_recent_listing: false, is_sold: false,
  land_size: "", district: "", area: "",
  // Rent-specific
  advance: "", deposit: "", parking: "", maid_room: false, maid_washroom: false, washrooms: "", min_period: "",
  // Amenities
  amenities: [] as string[], has_amenities: false,
};

const formatWithCommas = (value: string) => {
  const digits = value.replace(/[^0-9]/g, "");
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

const stripCommas = (value: string) => value.replace(/,/g, "");

// DB stores plural categories (apartments/houses/commercial/lands) due to a CHECK constraint,
// but the form UI uses singular values. Map at the boundaries.
const CATEGORY_TO_DB: Record<string, string> = {
  apartment: "apartments",
  house: "houses",
  commercial: "commercial",
  land: "lands",
};
const CATEGORY_FROM_DB: Record<string, string> = {
  apartments: "apartment",
  houses: "house",
  commercial: "commercial",
  lands: "land",
};

// Encode rent + amenities into features[] so no DB migration is needed
const encodeFeatures = (data: typeof emptyForm): string[] => {
  const feats: string[] = [];
  // Rent-only month fields (optional)
  if (data.tag === "For Rent") {
    if (data.advance) feats.push(`${RENT_PREFIX}advance=${String(data.advance).replace(/\D/g, "")}`);
    if (data.deposit) feats.push(`${RENT_PREFIX}deposit=${String(data.deposit).replace(/\D/g, "")}`);
    if (data.min_period) feats.push(`${RENT_PREFIX}min_period=${String(data.min_period).replace(/\D/g, "")}`);
  }
  // Universal property facilities (apply to sale + rent, hidden only for land)
  if (data.category !== "land") {
    if (data.parking) feats.push(`${RENT_PREFIX}parking=${data.parking}`);
    if (data.maid_room) feats.push(`${RENT_PREFIX}maid_room=1`);
    if (data.maid_washroom) feats.push(`${RENT_PREFIX}maid_washroom=1`);
  }
  data.amenities.forEach((a) => feats.push(`${AMEN_PREFIX}${a}`));
  return feats;
};

const decodeFeatures = (features: string[] | null) => {
  const out = {
    advance: "", deposit: "", parking: "", maid_room: false, maid_washroom: false, washrooms: "", min_period: "",
    amenities: [] as string[],
  };
  (features || []).forEach((f) => {
    if (f.startsWith(AMEN_PREFIX)) {
      out.amenities.push(f.slice(AMEN_PREFIX.length));
    } else if (f.startsWith(RENT_PREFIX)) {
      const [k, v] = f.slice(RENT_PREFIX.length).split("=");
      if (k === "advance") out.advance = v || "";
      else if (k === "deposit") out.deposit = v || "";
      else if (k === "parking") out.parking = v || "";
      else if (k === "maid_room") out.maid_room = v === "1";
      else if (k === "maid_washroom" || k === "main_washroom") out.maid_washroom = v === "1";
      else if (k === "washrooms") out.washrooms = v || "";
      else if (k === "min_period") out.min_period = v || "";
    }
  });
  return out;
};

export default function PropertiesManager() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState(emptyForm);
  const [currentPage, setCurrentPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [uploading, setUploading] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [areaSearch, setAreaSearch] = useState("");
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  const areaDropdownRef = useRef<HTMLDivElement>(null);
  const [amenitySearch, setAmenitySearch] = useState("");

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (areaDropdownRef.current && !areaDropdownRef.current.contains(e.target as Node)) {
        setShowAreaDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const { data: properties = [] } = useProperties();
  const queryClient = useQueryClient();

  const filteredProperties = properties.filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.ceil(filteredProperties.length / ITEMS_PER_PAGE);
  const paginated = filteredProperties.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const openAddModal = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setIsModalOpen(true);
  };

  const openEditModal = (p: typeof properties[0]) => {
    setEditingId(p.id);
    // Parse district and area from existing location (format: "Area, District" or just free text)
    let district = "";
    let area = "";
    const loc = p.location || "";
    const parts = loc.split(",").map((s: string) => s.trim());
    if (parts.length >= 2) {
      const lastPart = parts[parts.length - 1];
      if (sriLankaDistricts.includes(lastPart)) {
        district = lastPart;
        area = parts.slice(0, -1).join(", ");
      }
    }
    const decoded = decodeFeatures(p.features);
    setFormData({
      title: p.title,
      location: p.location,
      price: p.price,
      price_value: p.price_value ? formatWithCommas(String(p.price_value)) : "",
      category: CATEGORY_FROM_DB[p.category] || p.category,
      beds: p.beds ? String(p.beds) : "",
      baths: p.baths ? String(p.baths) : "",
      sqft: p.sqft,
      tag: p.tag,
      description: p.description || "",
      img_url: p.img_url || "",
      images: p.images || [],
      is_featured: p.is_featured,
      is_recent_listing: p.is_recent_listing,
      is_sold: p.is_sold,
      land_size: p.land_size || "",
      district,
      area,
      ...decoded,
      has_amenities: decoded.amenities.length > 0,
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const newUrls: string[] = [];

    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/jpeg") && !file.type.startsWith("image/png")) {
        toast.error(`${file.name}: Only JPEG and PNG allowed`);
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name}: Max 10MB`);
        continue;
      }

      const ext = file.type.startsWith("image/png") ? "png" : "jpg";
      const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
      const { error } = await supabase.storage.from("property-images").upload(path, file);
      if (error) {
        toast.error(`Upload failed: ${error.message}`);
        continue;
      }
      const { data: urlData } = supabase.storage.from("property-images").getPublicUrl(path);
      newUrls.push(urlData.publicUrl);
    }

    if (newUrls.length > 0) {
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...newUrls],
        img_url: prev.img_url || newUrls[0],
      }));
      toast.success(`${newUrls.length} image(s) uploaded`);
    }
    setUploading(false);
  };

  const removeImage = (idx: number) => {
    setFormData(prev => {
      const updated = prev.images.filter((_, i) => i !== idx);
      return {
        ...prev,
        images: updated,
        img_url: updated.length > 0 ? updated[0] : "",
      };
    });
  };

  const handleDragStart = (idx: number) => setDragIdx(idx);
  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIdx === null || dragIdx === idx) return;
    setFormData(prev => {
      const imgs = [...prev.images];
      const [moved] = imgs.splice(dragIdx, 1);
      imgs.splice(idx, 0, moved);
      return { ...prev, images: imgs, img_url: imgs[0] || "" };
    });
    setDragIdx(idx);
  };
  const handleDragEnd = () => setDragIdx(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: formatPropertyTitle(formData.title).trim(),
      location: formData.district
        ? (formData.area ? `${formData.area}, ${formData.district}` : formData.district)
        : formData.location,
      price: formData.price,
      price_value: Number(stripCommas(formData.price_value)) || 0,
      category: CATEGORY_TO_DB[formData.category] || formData.category,
      beds: Number(formData.beds) || 0,
      baths: Number(formData.baths) || 0,
      sqft: formData.sqft || "—",
      tag: formData.tag,
      description: formData.description || null,
      img_url: formData.images[0] || formData.img_url || null,
      images: formData.images,
      is_featured: formData.is_featured,
      is_recent_listing: formData.is_recent_listing,
      is_sold: formData.is_sold,
      land_size: formData.land_size || null,
      features: encodeFeatures(formData),
    };

    if (editingId) {
      const { error } = await supabase.from("properties").update(payload).eq("id", editingId);
      if (error) { toast.error("Failed to update: " + error.message); return; }
      toast.success("Property updated!");
    } else {
      const { error } = await supabase.from("properties").insert(payload);
      if (error) { toast.error("Failed to create: " + error.message); return; }
      toast.success("Property created!");
    }

    queryClient.invalidateQueries({ queryKey: ["properties"] });
    setIsModalOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
  };

  const handleDelete = async (id: string, title: string) => {
    if (!window.confirm(`Delete "${title}"?`)) return;
    const { error } = await supabase.from("properties").delete().eq("id", id);
    if (error) { toast.error("Failed to delete: " + error.message); return; }
    queryClient.invalidateQueries({ queryKey: ["properties"] });
    toast.success("Property deleted.");
  };

  const inputClass = "w-full px-4 py-3 bg-secondary rounded-xl border border-transparent focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-400/10 outline-none transition-all font-medium";

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Properties</h2>
          <p className="text-muted-foreground mt-1">{properties.length} total listings • Manage your real estate portfolio</p>
        </div>
        <button onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold tracking-wide text-sm text-white transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
          style={{ background: "linear-gradient(135deg, #f5c518, #e8a000)" }}
        >
          <Plus size={18} /> Add Property
        </button>
      </div>

      {/* Filters Row */}
      <div className="bg-white rounded-2xl border border-muted shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-muted bg-white flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:max-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input type="text" placeholder="Search properties..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-10 pr-4 py-2 bg-secondary rounded-lg border border-transparent focus:bg-white focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none transition-all text-sm font-medium"
            />
          </div>
          <div className="flex gap-1 flex-wrap">
            {["all", "houses", "apartments", "commercial", "lands"].map((cat) => (
              <button key={cat} onClick={() => { setCategoryFilter(cat); setCurrentPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${categoryFilter === cat ? "bg-foreground text-white" : "bg-secondary text-foreground/60 hover:bg-secondary/80"}`}
              >{cat === "all" ? "All" : cat}</button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-muted bg-secondary/50">
                <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap">Property</th>
                <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap">Location</th>
                <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap">Price</th>
                <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap">Status</th>
                <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap text-center">Featured</th>
                <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap text-center">Recent</th>
                <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap text-center">Sold</th>
                <th className="py-4 px-6 text-xs font-bold text-foreground/60 uppercase tracking-widest whitespace-nowrap text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-muted/50 text-sm">
              {paginated.length > 0 ? paginated.map((p) => (
                <tr key={p.id} className="hover:bg-amber-50/50 transition-colors group">
                  <td className="py-3 px-6">
                    <div className="flex items-center gap-3">
                      <img src={p.img_url || placeholderImg} alt={p.title} className="w-12 h-10 rounded-md object-cover border border-muted" />
                      <span className="font-bold text-foreground max-w-[200px] truncate block">{p.title}</span>
                    </div>
                  </td>
                  <td className="py-3 px-6 text-muted-foreground font-medium whitespace-nowrap">{p.location}</td>
                  <td className="py-3 px-6 font-bold text-foreground whitespace-nowrap">{formatPriceDisplay(p.price)}</td>
                  <td className="py-3 px-6 whitespace-nowrap">
                    <span className={`px-4 py-1.5 rounded-md text-[13px] font-black uppercase tracking-widest ${p.tag === "For Rent" ? "bg-amber-100 text-[#e8a000] border border-amber-200" : "bg-red-100 text-red-700 border border-red-200"}`}>
                      {p.tag.replace("For ", "")}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-center">
                    <button
                      onClick={async () => {
                        const { error } = await supabase.from("properties").update({ is_featured: !p.is_featured }).eq("id", p.id);
                        if (error) { toast.error("Failed"); return; }
                        queryClient.invalidateQueries({ queryKey: ["properties"] });
                        toast.success(p.is_featured ? "Removed from featured" : "Marked as featured");
                      }}
                      className={`p-1.5 rounded-md transition-colors ${p.is_featured ? "bg-amber-100 text-amber-600" : "text-foreground/30 hover:text-amber-500 hover:bg-amber-50"}`}
                    >
                      <Star size={16} fill={p.is_featured ? "currentColor" : "none"} />
                    </button>
                  </td>
                  <td className="py-3 px-6 text-center">
                    <button
                      onClick={async () => {
                        const { error } = await supabase.from("properties").update({ is_recent_listing: !p.is_recent_listing }).eq("id", p.id);
                        if (error) { toast.error("Failed"); return; }
                        queryClient.invalidateQueries({ queryKey: ["properties"] });
                        toast.success(p.is_recent_listing ? "Removed from recent" : "Marked as recent listing");
                      }}
                      className={`p-1.5 rounded-md transition-colors ${p.is_recent_listing ? "bg-blue-100 text-blue-600" : "text-foreground/30 hover:text-blue-500 hover:bg-blue-50"}`}
                    >
                      <Clock size={16} />
                    </button>
                   </td>
                  <td className="py-3 px-6 text-center">
                    <button
                      onClick={async () => {
                        const { error } = await supabase.from("properties").update({ is_sold: !p.is_sold }).eq("id", p.id);
                        if (error) { toast.error("Failed"); return; }
                        queryClient.invalidateQueries({ queryKey: ["properties"] });
                        toast.success(p.is_sold ? "Unmarked as sold" : "Marked as sold");
                      }}
                      className={`p-1.5 rounded-md transition-colors ${p.is_sold ? "bg-red-100 text-red-600" : "text-foreground/30 hover:text-red-500 hover:bg-red-50"}`}
                    >
                      <Ban size={16} />
                    </button>
                  </td>
                  <td className="py-3 px-6 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => openEditModal(p)} className="p-1.5 text-foreground/50 hover:text-amber-600 hover:bg-amber-100 rounded-md transition-colors" title="Edit">
                        <Edit2 size={16} />
                      </button>
                      <button onClick={() => handleDelete(p.id, p.title)} className="p-1.5 text-foreground/50 hover:text-red-600 hover:bg-red-100 rounded-md transition-colors" title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan={8} className="py-12 text-center text-muted-foreground font-medium">No properties found</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-muted bg-white flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">
            Page <strong className="text-foreground">{currentPage}</strong> of <strong className="text-foreground">{totalPages || 1}</strong> — {filteredProperties.length} properties
          </p>
          {totalPages > 1 && (
            <div className="flex items-center gap-1">
              <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}
                className="p-1.5 rounded-md border border-muted hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronLeft size={16} />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let page: number;
                if (totalPages <= 5) page = i + 1;
                else if (currentPage <= 3) page = i + 1;
                else if (currentPage >= totalPages - 2) page = totalPages - 4 + i;
                else page = currentPage - 2 + i;
                return (
                  <button key={page} onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-md text-xs font-bold transition-all ${currentPage === page ? "bg-foreground text-white" : "bg-secondary text-foreground/60 hover:bg-secondary/80"}`}
                  >{page}</button>
                );
              })}
              <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                className="p-1.5 rounded-md border border-muted hover:bg-secondary disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50" />
            <motion.div initial={{ opacity: 0, x: "100%" }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 bottom-0 w-full sm:w-[600px] lg:w-[700px] bg-white shadow-2xl z-50 overflow-hidden border-l border-muted flex flex-col"
            >
              <div className="flex items-center justify-between p-6 border-b border-muted bg-secondary/30">
                <h3 className="text-xl font-bold text-foreground">{editingId ? "Edit Property" : "Add New Property"}</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-muted rounded-full text-foreground/50 transition-colors"><X size={20} /></button>
              </div>

              <div className="p-6 overflow-y-auto">
                <form id="property-form" onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Property Title</label>
                      <input required type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} onBlur={(e) => setFormData({ ...formData, title: formatPropertyTitle(e.target.value).trim() })} placeholder="e.g. Luxury Villa in Colombo 07" className={inputClass} />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">District</label>
                      <select required value={formData.district} onChange={(e) => setFormData({ ...formData, district: e.target.value, area: "", location: "" })} className={`${inputClass} appearance-none`}>
                        <option value="">Select District</option>
                        {sriLankaDistricts.map((d) => (
                          <option key={d} value={d}>{d}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      {formData.district === "Colombo" ? (
                        <>
                          <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Area</label>
                          <div className="relative" ref={areaDropdownRef}>
                            <input
                              type="text"
                              required
                              value={areaSearch || formData.area}
                              onChange={(e) => {
                                setAreaSearch(e.target.value);
                                setShowAreaDropdown(true);
                                if (!e.target.value) setFormData({ ...formData, area: "" });
                              }}
                              onFocus={() => setShowAreaDropdown(true)}
                              placeholder="Type to search area..."
                              className={inputClass}
                              autoComplete="off"
                            />
                            {showAreaDropdown && (
                              <div className="absolute left-0 right-0 top-full mt-1 max-h-48 overflow-y-auto rounded-md border border-border bg-card shadow-lg z-50">
                                {colomboAreas
                                  .filter((a) => a.toLowerCase().includes((areaSearch || "").toLowerCase()))
                                  .map((a) => (
                                    <button
                                      key={a}
                                      type="button"
                                      onClick={() => {
                                        setFormData({ ...formData, area: a });
                                        setAreaSearch("");
                                        setShowAreaDropdown(false);
                                      }}
                                      className="w-full text-left px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground transition-colors"
                                    >
                                      {a}
                                    </button>
                                  ))}
                                {colomboAreas.filter((a) => a.toLowerCase().includes((areaSearch || "").toLowerCase())).length === 0 && (
                                  <div className="px-3 py-2 text-sm text-muted-foreground">No areas found</div>
                                )}
                              </div>
                            )}
                          </div>
                        </>
                      ) : formData.district ? (
                        <>
                          <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Location</label>
                          <input required type="text" value={formData.area} onChange={(e) => setFormData({ ...formData, area: e.target.value })} placeholder="Type city or area" className={inputClass} />
                        </>
                      ) : (
                        <>
                          <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Location</label>
                          <input disabled placeholder="Select a district first" className={`${inputClass} opacity-50`} />
                        </>
                      )}
                    </div>
                    <div>
                      <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Price Display</label>
                      <input required type="text" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} placeholder="e.g. ₨ 25.0M" className={inputClass} />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Price Value (numeric)</label>
                      <input required type="text" inputMode="numeric" value={formData.price_value} onChange={(e) => setFormData({ ...formData, price_value: formatWithCommas(e.target.value) })} placeholder="25,000,000" className={inputClass} />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Category</label>
                      <select required value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className={`${inputClass} appearance-none`}>
                        <option value="apartment">Apartment</option>
                        <option value="house">House</option>
                        <option value="commercial">Commercial</option>
                        <option value="land">Land</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Status</label>
                      <select required value={formData.tag} onChange={(e) => setFormData({ ...formData, tag: e.target.value })} className={`${inputClass} appearance-none`}>
                        <option value="For Sale">Sale</option>
                        <option value="For Rent">Rent</option>
                      </select>
                    </div>
                    {/* Beds & Baths — only for apartment & house */}
                    {(formData.category === "apartment" || formData.category === "house") && (
                      <>
                        <div>
                          <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Beds</label>
                          <input type="text" inputMode="numeric" value={formData.beds} onChange={(e) => { const v = e.target.value.replace(/[^0-9]/g, ""); setFormData({ ...formData, beds: v }); }} placeholder="0" className={inputClass} />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Baths</label>
                          <input type="text" inputMode="numeric" value={formData.baths} onChange={(e) => { const v = e.target.value.replace(/[^0-9]/g, ""); setFormData({ ...formData, baths: v }); }} placeholder="0" className={inputClass} />
                        </div>
                      </>
                    )}

                    {/* Sqft — for everything except land */}
                    {formData.category !== "land" && (
                      <div>
                        <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Sqft</label>
                        <input type="text" value={formData.sqft} onChange={(e) => setFormData({ ...formData, sqft: e.target.value })} placeholder="e.g. 1500 sqft" className={inputClass} />
                      </div>
                    )}

                    {/* Land Size — for land & house only */}
                    {(formData.category === "land" || formData.category === "house") && (
                      <div>
                        <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Land Size</label>
                        <input type="text" value={formData.land_size} onChange={(e) => setFormData({ ...formData, land_size: e.target.value })} placeholder="e.g. 10 perches" className={inputClass} />
                      </div>
                    )}

                    {/* Parking & Maid Room — universal facilities (hidden for land) */}
                    {formData.category !== "land" && (
                      <>
                        <div>
                          <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Parking (slots)</label>
                          <input type="text" inputMode="numeric" value={formData.parking} onChange={(e) => setFormData({ ...formData, parking: e.target.value.replace(/[^0-9]/g, "") })} placeholder="e.g. 2" className={inputClass} />
                        </div>
                        <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-secondary border border-transparent hover:border-amber-300 transition-colors self-end">
                          <input type="checkbox" checked={formData.maid_room} onChange={(e) => setFormData({ ...formData, maid_room: e.target.checked })}
                            className="w-5 h-5 rounded border-2 border-amber-300 text-amber-500 focus:ring-amber-400/30 accent-amber-500" />
                          <span className="text-sm font-bold text-foreground">Maid Room available</span>
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl bg-secondary border border-transparent hover:border-amber-300 transition-colors self-end">
                          <input type="checkbox" checked={formData.maid_washroom} onChange={(e) => setFormData({ ...formData, maid_washroom: e.target.checked })}
                            className="w-5 h-5 rounded border-2 border-amber-300 text-amber-500 focus:ring-amber-400/30 accent-amber-500" />
                          <span className="text-sm font-bold text-foreground">Maid Washroom available</span>
                        </label>
                      </>
                    )}

                    {/* RENT-SPECIFIC: months of advance & deposit */}
                    {formData.tag === "For Rent" && (
                      <div className="sm:col-span-2 rounded-2xl border-2 border-amber-200 bg-amber-50/40 p-5 space-y-4">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest">Rent Details</span>
                        </div>
                        <div className="grid sm:grid-cols-3 gap-4">
                          <div>
                            <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Advance (months)</label>
                            <input type="number" min="0" max="36" value={formData.advance} onChange={(e) => setFormData({ ...formData, advance: e.target.value.replace(/\D/g, "") })} placeholder="e.g. 6" className={inputClass} />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Deposit (months)</label>
                            <input type="number" min="0" max="36" value={formData.deposit} onChange={(e) => setFormData({ ...formData, deposit: e.target.value.replace(/\D/g, "") })} placeholder="e.g. 2" className={inputClass} />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Min. Period (months)</label>
                            <input type="number" min="0" max="60" value={formData.min_period} onChange={(e) => setFormData({ ...formData, min_period: e.target.value.replace(/\D/g, "") })} placeholder="e.g. 12" className={inputClass} />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* AMENITIES — Apartments always; Houses via toggle */}
                    {(formData.category === "apartment" || formData.category === "house") && (
                      <div className="sm:col-span-2 rounded-2xl border-2 border-blue-100 bg-blue-50/30 p-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <Sparkles size={16} className="text-blue-500" />
                            <span className="text-sm font-black uppercase tracking-widest text-foreground">Amenities</span>
                            {formData.amenities.length > 0 && (
                              <span className="text-[11px] font-bold text-blue-600">({formData.amenities.length} selected)</span>
                            )}
                          </div>
                          {formData.category === "house" && (
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input type="checkbox" checked={formData.has_amenities} onChange={(e) => setFormData({ ...formData, has_amenities: e.target.checked, amenities: e.target.checked ? formData.amenities : [] })}
                                className="w-4 h-4 rounded border-2 border-blue-300 accent-blue-500" />
                              <span className="text-xs font-bold text-foreground/70">This house has amenities</span>
                            </label>
                          )}
                        </div>

                        {(formData.category === "apartment" || formData.has_amenities) && (
                          <>
                            {/* Selected chips */}
                            {formData.amenities.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {formData.amenities.map((a) => (
                                  <span key={a} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500 text-white text-xs font-bold">
                                    {a}
                                    <button type="button" onClick={() => setFormData({ ...formData, amenities: formData.amenities.filter((x) => x !== a) })} className="hover:bg-white/20 rounded-full p-0.5">
                                      <X size={12} />
                                    </button>
                                  </span>
                                ))}
                              </div>
                            )}

                            {/* Search + add */}
                            <div className="relative">
                              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                              <input
                                type="text"
                                value={amenitySearch}
                                onChange={(e) => setAmenitySearch(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" && amenitySearch.trim()) {
                                    e.preventDefault();
                                    const v = amenitySearch.trim();
                                    if (!formData.amenities.includes(v)) {
                                      setFormData({ ...formData, amenities: [...formData.amenities, v] });
                                    }
                                    setAmenitySearch("");
                                  }
                                }}
                                placeholder="Search amenity or type custom + Enter"
                                className={`${inputClass} pl-10`}
                              />
                            </div>

                            {/* Suggestion chips */}
                            <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                              {AMENITY_OPTIONS
                                .filter((a) => !formData.amenities.includes(a) && a.toLowerCase().includes(amenitySearch.toLowerCase()))
                                .slice(0, 40)
                                .map((a) => (
                                  <button
                                    key={a}
                                    type="button"
                                    onClick={() => setFormData({ ...formData, amenities: [...formData.amenities, a] })}
                                    className="px-3 py-1.5 rounded-full bg-white border border-blue-200 text-xs font-bold text-foreground/70 hover:bg-blue-500 hover:text-white hover:border-blue-500 transition-all"
                                  >
                                    + {a}
                                  </button>
                                ))}
                              {amenitySearch.trim() && !AMENITY_OPTIONS.some((a) => a.toLowerCase() === amenitySearch.toLowerCase()) && !formData.amenities.includes(amenitySearch.trim()) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setFormData({ ...formData, amenities: [...formData.amenities, amenitySearch.trim()] });
                                    setAmenitySearch("");
                                  }}
                                  className="px-3 py-1.5 rounded-full bg-amber-500 text-white text-xs font-black hover:bg-amber-600 transition-all"
                                >
                                  + Add custom: "{amenitySearch.trim()}"
                                </button>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {/* Image Upload Section */}
                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Property Images</label>
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-muted hover:border-amber-400 rounded-xl p-6 text-center cursor-pointer transition-all hover:bg-amber-50/30 group"
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/jpeg,image/png"
                          multiple
                          className="hidden"
                          onChange={(e) => handleImageUpload(e.target.files)}
                        />
                        <Upload size={28} className="mx-auto mb-2 text-muted-foreground group-hover:text-amber-500 transition-colors" />
                        <p className="text-sm font-bold text-foreground/60 group-hover:text-amber-600">
                          {uploading ? "Uploading..." : "Click to upload JPEG or PNG images"}
                        </p>
                        <p className="text-[10px] text-foreground/40 mt-1">Max 10MB per file • Drag images below to reorder</p>
                      </div>

                      {/* Image Gallery Preview */}
                      {formData.images.length > 0 && (
                        <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-3">
                          {formData.images.map((url, idx) => (
                            <div
                              key={idx}
                              draggable
                              onDragStart={() => handleDragStart(idx)}
                              onDragOver={(e) => handleDragOver(e, idx)}
                              onDragEnd={handleDragEnd}
                              className={`relative group/img rounded-xl overflow-hidden border-2 aspect-square cursor-grab active:cursor-grabbing transition-all ${
                                dragIdx === idx ? "border-amber-400 opacity-50 scale-95" : idx === 0 ? "border-amber-400" : "border-muted"
                              }`}
                            >
                              <img src={url} alt={`Image ${idx + 1}`} className="w-full h-full object-cover" />
                              {idx === 0 && (
                                <span className="absolute top-1 left-1 bg-amber-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-md uppercase">Main</span>
                              )}
                              <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/40 transition-all flex items-center justify-center gap-1 opacity-0 group-hover/img:opacity-100">
                                <GripVertical size={16} className="text-white" />
                                <button
                                  type="button"
                                  onClick={() => removeImage(idx)}
                                  className="p-1 bg-red-500 rounded-full text-white hover:bg-red-600"
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="text-xs font-bold text-foreground/60 uppercase tracking-widest mb-2 block">Description</label>
                      <textarea rows={5} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe the property..." className={`${inputClass} resize-none`} />
                    </div>

                    {/* Homepage visibility toggles */}
                    <div className="sm:col-span-2 flex flex-wrap gap-6 pt-2">
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="checkbox" checked={formData.is_featured} onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                          className="w-5 h-5 rounded border-2 border-amber-300 text-amber-500 focus:ring-amber-400/30 accent-amber-500" />
                        <div>
                          <span className="text-sm font-bold text-foreground flex items-center gap-1.5"><Star size={14} className="text-amber-500" /> Featured Property</span>
                          <span className="text-[10px] text-foreground/40 block">Show on homepage featured section</span>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="checkbox" checked={formData.is_recent_listing} onChange={(e) => setFormData({ ...formData, is_recent_listing: e.target.checked })}
                          className="w-5 h-5 rounded border-2 border-blue-300 text-blue-500 focus:ring-blue-400/30 accent-blue-500" />
                        <div>
                          <span className="text-sm font-bold text-foreground flex items-center gap-1.5"><Clock size={14} className="text-blue-500" /> Recent Listing</span>
                          <span className="text-[10px] text-foreground/40 block">Show on homepage latest listings</span>
                        </div>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input type="checkbox" checked={formData.is_sold} onChange={(e) => setFormData({ ...formData, is_sold: e.target.checked })}
                          className="w-5 h-5 rounded border-2 border-red-300 text-red-500 focus:ring-red-400/30 accent-red-500" />
                        <div>
                          <span className="text-sm font-bold text-foreground flex items-center gap-1.5"><Ban size={14} className="text-red-500" /> Sold / Rented Out</span>
                          <span className="text-[10px] text-foreground/40 block">Shows sold or rented out stamp based on property type</span>
                        </div>
                      </label>
                    </div>
                  </div>
                </form>
              </div>

              <div className="p-6 border-t border-muted bg-secondary/30 flex justify-end gap-3 shrink-0">
                <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 rounded-xl font-bold text-sm text-foreground/60 hover:text-foreground hover:bg-muted transition-colors">Cancel</button>
                <button type="submit" form="property-form" disabled={uploading}
                  className="px-5 py-2.5 rounded-xl font-bold text-sm text-white transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5 flex items-center gap-2 disabled:opacity-50"
                  style={{ background: "linear-gradient(135deg, #f5c518, #e8a000)" }}
                >
                  {editingId ? <><Save size={16} /> Update</> : <><Plus size={16} /> Publish</>}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
