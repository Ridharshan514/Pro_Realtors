import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, Send, User, Mail, Phone, Building2, 
  MapPin, Loader2, Home, Upload, X, CheckCircle2, 
  Trash2, DollarSign, MoveHorizontal, Plus
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import SEOHead from "@/components/SEOHead";

export default function ListProperty() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    propertyType: "Residential",
    location: "",
    price: "",
    sqft: "",
    description: ""
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    
    setUploading(true);
    const newUrls: string[] = [];

    for (const file of Array.from(files)) {
      const allowedImageTypes: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
      const safeExt = allowedImageTypes[file.type];
      if (!safeExt) {
        toast.error(`${file.name}: Only JPG, PNG, and WebP images are allowed`);
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error(`${file.name}: Max 10MB`);
        continue;
      }

      try {
        const path = `listing-requests/${Date.now()}-${Math.random().toString(36).slice(2)}.${safeExt}`;
        const { error: uploadError } = await supabase.storage.from("property-images").upload(path, file);
        
        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from("property-images").getPublicUrl(path);
        newUrls.push(urlData.publicUrl);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Upload failed";
        toast.error(`Failed to upload ${file.name}: ${message}`);
      }
    }

    setImages(prev => [...prev, ...newUrls]);
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      toast.error("Please upload at least one image of your property.");
      return;
    }
    
    setIsSubmitting(true);

    try {
      // We store the structured data and images in the message field as JSON
      const richMessage = JSON.stringify({
        type: "LISTING_REQUEST",
        propertyType: formData.propertyType,
        location: formData.location,
        price: formData.price,
        sqft: formData.sqft,
        description: formData.description,
        images: images
      });

      const { error } = await supabase.from("contact_inquiries").insert({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: `[LISTING REQUEST] ${richMessage}`,
        status: "pending"
      });

      if (error) throw error;

      toast.success("Property listed successfully! We will contact you soon.");
      setTimeout(() => navigate("/"), 2500);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to submit listing";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-white py-20 px-6">
      <SEOHead
        title="List Your Property | Pro Realtors Sri Lanka"
        description="Submit your property to Pro Realtors. Reach serious buyers and tenants across Colombo with Sri Lanka's trusted real estate professionals."
        canonical="/list-property"
      />
      <div className="container max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-16 gap-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="text-white/60 hover:text-white hover:bg-white/10 gap-2 uppercase tracking-widest text-[10px] font-bold"
          >
            <ArrowLeft size={16} /> Back
          </Button>
          <div className="text-center flex-1">
            <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter mb-2">
              List Your <span className="text-amber-500">Property</span>
            </h1>
            <p className="text-white/40 uppercase tracking-[0.3em] text-[10px] font-bold">Turn your asset into an opportunity</p>
          </div>
          <Link to="/">
            <Button 
              variant="outline"
              className="border-white/10 bg-white/5 text-white/80 hover:bg-white/10 gap-2 uppercase tracking-widest text-[10px] font-bold"
            >
              <Home size={16} /> Home
            </Button>
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Photos Section */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-white/5 rounded-3xl border border-white/10 p-8">
              <h2 className="text-xl font-bold uppercase tracking-widest mb-6 flex items-center gap-4">
                Property <span className="text-amber-500">Photos</span>
                <span className="flex-1 h-px bg-white/10" />
              </h2>
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-2xl border-2 border-dashed border-white/10 hover:border-amber-500/50 hover:bg-amber-500/5 transition-all cursor-pointer flex flex-col items-center justify-center gap-4 group"
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  multiple 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  className="hidden" 
                />
                <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-amber-500/20 transition-all">
                  <Upload size={32} className="text-white/20 group-hover:text-amber-500" />
                </div>
                <div className="text-center px-6">
                  <p className="text-sm font-bold uppercase tracking-widest mb-1">Click to Upload</p>
                  <p className="text-[10px] text-white/40 font-medium leading-relaxed">
                    High-quality JPEG or PNG files.<br />Minimum 3 photos recommended.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-6">
                <AnimatePresence>
                  {images.map((url, i) => (
                    <motion.div 
                      key={url}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      className="aspect-square rounded-xl border border-white/10 overflow-hidden relative group"
                    >
                      <img src={url} alt="Uploaded" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeImage(i); }}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                      >
                        <Trash2 className="text-red-500" size={24} />
                      </button>
                    </motion.div>
                  ))}
                  {uploading && (
                    <div className="aspect-square rounded-xl border border-white/10 bg-white/5 flex items-center justify-center">
                      <Loader2 className="animate-spin text-amber-500" size={24} />
                    </div>
                  )}
                </AnimatePresence>
                {images.length < 9 && !uploading && images.length > 0 && (
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-xl border border-dashed border-white/10 hover:border-amber-500/50 flex items-center justify-center transition-all bg-white/5 hover:bg-amber-500/5 group"
                  >
                    <Plus className="text-white/20 group-hover:text-amber-500" size={24} />
                  </button>
                )}
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-amber-500/5 border border-amber-500/10">
              <h3 className="text-amber-500 font-bold uppercase tracking-widest text-xs mb-3">Why list with us?</h3>
              <ul className="space-y-4">
                {[
                  "Premium global marketing exposure",
                  "Expert property valuation services",
                  "Secure and professional negotiations",
                  "Direct access to verified investors"
                ].map((item, i) => (
                  <li key={i} className="flex gap-3 text-xs font-medium text-white/60">
                    <CheckCircle2 size={16} className="text-amber-500 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Details Section */}
          <div className="lg:col-span-7 space-y-8">
            <div className="bg-white/5 rounded-3xl border border-white/10 p-8 sm:p-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2" />
              
              <div className="space-y-10">
                {/* User Info */}
                <section>
                  <h2 className="text-xl font-bold uppercase tracking-widest mb-8 flex items-center gap-4">
                    Seller <span className="text-amber-500">Identity</span>
                    <span className="flex-1 h-px bg-white/10" />
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Your Name</label>
                      <div className="relative group">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-amber-500 transition-colors" size={18} />
                        <Input
                          required
                          className="h-14 pl-12 bg-white/5 border-white/10 focus:border-amber-500/50 rounded-xl transition-all"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Email</label>
                      <div className="relative group">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-amber-500 transition-colors" size={18} />
                        <Input
                          required
                          type="email"
                          className="h-14 pl-12 bg-white/5 border-white/10 focus:border-amber-500/50 rounded-xl transition-all"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2 sm:col-span-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Phone Number</label>
                      <div className="relative group">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-amber-500 transition-colors" size={18} />
                        <Input
                          required
                          className="h-14 pl-12 bg-white/5 border-white/10 focus:border-amber-500/50 rounded-xl transition-all"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* Property Detail Fields */}
                <section>
                  <h2 className="text-xl font-bold uppercase tracking-widest mb-8 flex items-center gap-4">
                    Property <span className="text-amber-500">Intelligence</span>
                    <span className="flex-1 h-px bg-white/10" />
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Property Type</label>
                      <select 
                        className="w-full h-14 px-6 bg-white/5 border border-white/10 focus:border-amber-500/50 rounded-xl transition-all outline-none text-sm font-bold uppercase tracking-widest appearance-none cursor-pointer"
                        value={formData.propertyType}
                        onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                      >
                        <option value="Residential">Residential</option>
                        <option value="Commercial">Commercial</option>
                        <option value="Land">Land</option>
                        <option value="Apartment">Apartment</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Location</label>
                      <div className="relative group">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-amber-500 transition-colors" size={18} />
                        <Input
                          required
                          className="h-14 pl-12 bg-white/5 border-white/10 focus:border-amber-500/50 rounded-xl transition-all"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Expected Price</label>
                      <div className="relative group">
                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-amber-500 transition-colors" size={18} />
                        <Input
                          required
                          className="h-14 pl-12 bg-white/5 border-white/10 focus:border-amber-500/50 rounded-xl transition-all"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Size (Sq.Ft)</label>
                      <div className="relative group">
                        <MoveHorizontal className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-amber-500 transition-colors" size={18} />
                        <Input
                          className="h-14 pl-12 bg-white/5 border-white/10 focus:border-amber-500/50 rounded-xl transition-all"
                          value={formData.sqft}
                          onChange={(e) => setFormData({ ...formData, sqft: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </section>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Extra Details / Description</label>
                  <Textarea
                    className="min-h-[140px] p-6 bg-white/5 border-white/10 focus:border-amber-500/50 rounded-xl transition-all resize-none"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <Button
                  disabled={isSubmitting || uploading}
                  className="w-full h-16 rounded-xl font-black uppercase tracking-[0.2em] transition-all duration-500 group overflow-hidden relative"
                  style={{
                    background: "linear-gradient(135deg, #f5c518, #e8a000)",
                    color: "#1a1200",
                    boxShadow: "0 10px 30px rgba(232,160,0,0.3)"
                  }}
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                  <span className="relative z-10 flex items-center justify-center gap-3">
                    {isSubmitting ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <>Submit Listing <Send size={18} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></>
                    )}
                  </span>
                </Button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
