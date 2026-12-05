import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Mail, Phone, User, MessageSquare, Send } from "lucide-react";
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
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const formSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter a valid phone number"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

interface PropertyInquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyId?: string;
  propertyTitle?: string;
}

export default function PropertyInquiryModal({
  isOpen,
  onClose,
  propertyId,
  propertyTitle,
}: PropertyInquiryModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: propertyTitle ? `I am interested in ${propertyTitle}. Please provide more details.` : "",
    },
  });

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("contact_inquiries").insert({
        name: values.name,
        email: values.email,
        phone: values.phone,
        message: values.message,
        property_id: propertyId || null,
        status: "pending",
      });

      if (error) throw error;

      toast.success("Inquiry sent successfully! Our team will contact you soon.");
      form.reset();
      onClose();
    } catch (error: unknown) {
      console.error("Error submitting inquiry:", error);
      toast.error("Failed to send inquiry. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-white rounded-2xl overflow-hidden border-muted shadow-2xl p-0">
        <div className="bg-[#0d1117] p-6 text-white relative h-32 flex flex-col justify-end">
           <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
           <DialogHeader className="relative z-10 text-left">
            <DialogTitle className="text-2xl font-black uppercase tracking-tight">Property Inquiry</DialogTitle>
            <DialogDescription className="text-white/60 font-medium text-sm">
              {propertyTitle ? `Inquiring about: ${propertyTitle}` : "Send us your property inquiry"}
            </DialogDescription>
          </DialogHeader>
        </div>
        
        <div className="p-8">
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
                          <Input {...field} placeholder="Your name" className="pl-10 h-12 bg-secondary/30 border-muted rounded-xl focus-visible:ring-primary/20" />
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
                          <Input {...field} placeholder="07XX XXX XXX" className="pl-10 h-12 bg-secondary/30 border-muted rounded-xl focus-visible:ring-primary/20" />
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
                        <Input {...field} placeholder="your@email.com" className="pl-10 h-12 bg-secondary/30 border-muted rounded-xl focus-visible:ring-primary/20" />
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
                    <FormLabel className="text-[10px] font-bold tracking-[0.3em] uppercase text-foreground/40">Your Message</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <MessageSquare size={16} className="absolute left-3 top-4 text-foreground/30" />
                        <Textarea {...field} placeholder="Write your inquiry here..." className="pl-10 min-h-[120px] bg-secondary/30 border-muted rounded-xl focus-visible:ring-primary/20 resize-none pt-3" />
                      </div>
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-14 rounded-xl text-[#1a1200] font-black uppercase tracking-widest relative overflow-hidden group shadow-[0_10px_30px_rgba(232,160,0,0.3)] border-none transition-all hover:translate-y-[-2px]"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#f5c518] to-[#e8a000] rotate-180 transition-transform duration-500 group-hover:scale-105" />
                <span className="relative z-10 flex items-center justify-center gap-3">
                  {isSubmitting ? "Sending..." : "Submit Inquiry"}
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
