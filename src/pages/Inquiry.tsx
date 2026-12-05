import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { 
  ArrowLeft, Send, User, Mail, Phone, MessageSquare, 
  Building2, MapPin, Loader2, Home 
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function Inquiry() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });

  const { data: property, isLoading } = useQuery({
    queryKey: ["property-inquiry", id],
    queryFn: async () => {
      if (!id || id === 'general') return null;
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("contact_inquiries").insert({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        property_id: id || null,
        status: "pending"
      });

      if (error) throw error;

      toast.success("Inquiry sent successfully!");
      setTimeout(() => navigate("/"), 2000);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to send inquiry";
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isGeneral = !id || id === 'general';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex items-center justify-center">
        <Loader2 className="animate-spin text-amber-500 w-12 h-12" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117] text-white py-20 px-6">
      <div className="container max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-between mb-12 gap-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="text-white/60 hover:text-white hover:bg-white/10 gap-2 uppercase tracking-widest text-[10px] font-bold"
          >
            <ArrowLeft size={16} /> Back
          </Button>
          <Link to="/">
            <Button 
              variant="outline"
              className="border-white/10 bg-white/5 text-white/80 hover:bg-white/10 gap-2 uppercase tracking-widest text-[10px] font-bold"
            >
              <Home size={16} /> Back Home
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <p className="text-[10px] font-bold tracking-[0.4em] uppercase text-amber-500 mb-2">
                {isGeneral ? "General" : "You are inquiring about"}
              </p>
              <h1 className="text-3xl font-black uppercase tracking-tight leading-none mb-6">
                {isGeneral ? "Send Us a Message" : (property?.title || "Property Inquiry")}
              </h1>
              
              {!isGeneral && property && (
                <div className="bg-white/5 rounded-2xl border border-white/10 overflow-hidden group">
                  <div className="aspect-video relative overflow-hidden">
                    <img 
                      src={property.img_url} 
                      alt={property.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d1117] to-transparent opacity-60" />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-white/60 text-xs font-bold uppercase tracking-widest mb-4">
                      <MapPin size={14} className="text-amber-500" />
                      {property.location}
                    </div>
                    <p className="text-xl font-black text-amber-500">{property.price}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 rounded-2xl bg-amber-500/5 border border-amber-500/10">
              <p className="text-sm text-white/60 leading-relaxed font-medium">
                Our team usually responds within <span className="text-amber-500 font-bold">2 business hours</span>. 
                Please provide as much detail as possible to help us serve you better.
              </p>
            </div>
          </div>

          <div className="lg:col-span-3">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 rounded-3xl border border-white/10 p-8 sm:p-10 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-[60px] rounded-full" />
              
              <h2 className="text-xl font-bold uppercase tracking-widest mb-8 flex items-center gap-4">
                Personal <span className="text-amber-500">Details</span>
                <span className="flex-1 h-px bg-white/10" />
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Full Name</label>
                    <div className="relative group">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-amber-500 transition-colors" size={18} />
                      <Input
                        required
                        placeholder="John Doe"
                        className="h-14 pl-12 bg-white/5 border-white/10 focus:border-amber-500/50 rounded-xl transition-all"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Email Address</label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-amber-500 transition-colors" size={18} />
                      <Input
                        required
                        type="email"
                        placeholder="john@example.com"
                        className="h-14 pl-12 bg-white/5 border-white/10 focus:border-amber-500/50 rounded-xl transition-all"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Phone Number</label>
                  <div className="relative group">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20 group-focus-within:text-amber-500 transition-colors" size={18} />
                    <Input
                      required
                      placeholder="+94 7X XXX XXXX"
                      className="h-14 pl-12 bg-white/5 border-white/10 focus:border-amber-500/50 rounded-xl transition-all"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-white/40 ml-1">Your Message</label>
                  <div className="relative group">
                    <MessageSquare className="absolute left-4 top-6 text-white/20 group-focus-within:text-amber-500 transition-colors" size={18} />
                    <Textarea
                      required
                      placeholder="I'm interested in this property. Please provide more details..."
                      className="min-h-[160px] pl-12 pt-5 bg-white/5 border-white/10 focus:border-amber-500/50 rounded-xl transition-all resize-none"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    />
                  </div>
                </div>

                <Button
                  disabled={isSubmitting}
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
                      <>Send Inquiry <Send size={18} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" /></>
                    )}
                  </span>
                </Button>
              </form>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
