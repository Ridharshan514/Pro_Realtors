import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Mail, Phone, User, MessageSquare, Send, Building2, MapPin, DollarSign } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  propertyType: z.string().min(1, "Please select a property type"),
  location: z.string().min(3, "Please enter a location"),
  price: z.string().optional(),
  message: z.string().min(10, "Please describe your property in at least 10 characters"),
});

interface ListPropertyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ListPropertyModal({
  isOpen,
  onClose,
}: ListPropertyModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      propertyType: "",
      location: "",
      price: "",
      message: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    try {
      const formattedMessage = `
[LISTING REQUEST]
Type: ${values.propertyType}
Location: ${values.location}
Expected Price: ${values.price || "N/A"}
---
Description:
${values.message}
      `.trim();

      const { error } = await supabase.from("contact_inquiries").insert({
        name: values.name,
        email: values.email,
        phone: values.phone,
        message: formattedMessage,
        status: "pending",
      });

      if (error) throw error;

      toast.success("Listing request submitted! Our agents will contact you for a valuation.");
      form.reset();
      onClose();
    } catch (error: unknown) {
      console.error("Error submitting listing request:", error);
      toast.error("Failed to submit request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[550px] bg-white rounded-2xl overflow-hidden border-muted shadow-2xl p-0">
        <div className="bg-[#0d1117] p-8 text-white relative">
           <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
           <DialogHeader className="relative z-10 text-left">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-4 mb-4"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                <Building2 size={24} className="text-primary" />
              </div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tight">List Your Property</DialogTitle>
            </motion.div>
            <DialogDescription className="text-white/60 font-medium text-base ml-[64px]">
              Partner with Pro Realtors for the best market exposure.
            </DialogDescription>
          </DialogHeader>
        </div>
        
        <div className="p-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40">Full Name</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/30" />
                          <Input {...field} placeholder="Your name" className="pl-10 h-12 bg-secondary/30 border-muted rounded-xl" />
                        </div>
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40">Phone Number</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/30" />
                          <Input {...field} placeholder="07XX XXX XXX" className="pl-10 h-12 bg-secondary/30 border-muted rounded-xl" />
                        </div>
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40">Email Address</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/30" />
                        <Input {...field} placeholder="your@email.com" className="pl-10 h-12 bg-secondary/30 border-muted rounded-xl" />
                      </div>
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="propertyType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40">Property Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="h-12 bg-secondary/30 border-muted rounded-xl">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="bg-white">
                          <SelectItem value="apartments">Apartments</SelectItem>
                          <SelectItem value="houses">Houses</SelectItem>
                          <SelectItem value="lands">Lands</SelectItem>
                          <SelectItem value="commercial">Commercial</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40">Location</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/30" />
                          <Input {...field} placeholder="City / Area" className="pl-10 h-12 bg-secondary/30 border-muted rounded-xl" />
                        </div>
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40">Expected Price (Optional)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/30" />
                        <Input {...field} placeholder="Rs. XXX,XXX,XXX" className="pl-10 h-12 bg-secondary/30 border-muted rounded-xl" />
                      </div>
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="message"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40">Property Description</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <MessageSquare size={16} className="absolute left-3 top-4 text-foreground/30" />
                        <Textarea {...field} placeholder="Provide details like size, rooms, features..." className="pl-10 min-h-[120px] bg-secondary/30 border-muted rounded-xl resize-none pt-3" />
                      </div>
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-14 rounded-xl text-[#1a1200] font-black uppercase tracking-widest relative overflow-hidden group shadow-[0_10px_30px_rgba(232,160,0,0.3)] border-none transition-all"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#f5c518] to-[#e8a000] rotate-180" />
                <span className="relative z-10 flex items-center justify-center gap-3">
                  {isSubmitting ? "Submitting..." : "Submit Listing"}
                  {!isSubmitting && <Send size={18} />}
                </span>
              </Button>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
