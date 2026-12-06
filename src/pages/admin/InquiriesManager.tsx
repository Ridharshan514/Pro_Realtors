import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { 
  Mail, Phone, Calendar, User, MessageSquare, Trash2, 
  CheckCircle2, Clock, Filter, Search, ArrowRight, Building2, ExternalLink 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { isSafeHttpUrl } from "@/lib/utils";

interface InquiryRecord {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  message: string;
  status: string;
  created_at: string;
  property_id?: string | null;
  properties?: { title: string; id: string } | null;
}

export default function InquiriesManager() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryRecord | null>(null);
  const [filterType, setFilterType] = useState<"all" | "inquiry" | "listing">("all");

  const { data: inquiries = [], isLoading } = useQuery<InquiryRecord[]>({
    queryKey: ["admin-inquiries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_inquiries")
        .select(`
          *,
          properties (
            title,
            id
          )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return (data || []) as InquiryRecord[];
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("contact_inquiries")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] });
      toast.success("Status updated");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("contact_inquiries")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-inquiries"] });
      toast.success("Inquiry deleted");
      setSelectedInquiry(null);
    },
  });

  const filteredInquiries = inquiries.filter((inquiry) => {
    const isListing = inquiry.message.includes("[LISTING REQUEST]");
    const matchesFilter = 
      filterType === "all" || 
      (filterType === "listing" && isListing) || 
      (filterType === "inquiry" && !isListing);
    
    const searchString = `${inquiry.name} ${inquiry.email} ${inquiry.phone}`.toLowerCase();
    const matchesSearch = searchString.includes(searchTerm.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  if (isLoading) {
    return <div className="p-8 text-center text-muted-foreground font-medium">Loading inquiries...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Inquiries & Leads</h2>
          <p className="text-muted-foreground mt-1">Manage property inquiries and listing requests from potential clients.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="h-10 px-4 rounded-xl border-muted bg-white text-foreground/60 font-bold gap-2">
            <Clock size={14} className="text-amber-500" />
            {inquiries?.filter((q) => q.status === "pending").length || 0} Pending
          </Badge>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-muted shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search by name, email or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 bg-secondary/30 border-muted rounded-xl"
            />
          </div>
          <div className="flex items-center gap-2 bg-secondary/30 p-1.5 rounded-xl border border-muted">
            {(["all", "inquiry", "listing"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                  filterType === type 
                    ? "bg-white text-amber-700 shadow-sm border border-muted" 
                    : "text-foreground/40 hover:text-foreground"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-muted overflow-hidden">
          <Table>
            <TableHeader className="bg-secondary/30">
              <TableRow className="hover:bg-transparent border-muted">
                <TableHead className="font-bold uppercase tracking-widest text-[10px] text-foreground/40 py-4">Client</TableHead>
                <TableHead className="font-bold uppercase tracking-widest text-[10px] text-foreground/40 py-4">Type</TableHead>
                <TableHead className="font-bold uppercase tracking-widest text-[10px] text-foreground/40 py-4">Property</TableHead>
                <TableHead className="font-bold uppercase tracking-widest text-[10px] text-foreground/40 py-4">Date</TableHead>
                <TableHead className="font-bold uppercase tracking-widest text-[10px] text-foreground/40 py-4">Status</TableHead>
                <TableHead className="py-4"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInquiries.length > 0 ? (
                filteredInquiries.map((inquiry) => {
                  const isListing = inquiry.message.includes("[LISTING REQUEST]");
                  return (
                    <TableRow 
                      key={inquiry.id} 
                      className="hover:bg-secondary/20 transition-colors border-muted cursor-pointer"
                      onClick={() => setSelectedInquiry(inquiry)}
                    >
                      <TableCell className="py-4">
                        <div className="flex flex-col">
                          <span className="font-bold text-foreground">{inquiry.name}</span>
                          <span className="text-xs text-muted-foreground">{inquiry.email}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge 
                          variant="secondary" 
                          className={`rounded-lg py-1 px-2.5 font-bold uppercase tracking-tighter text-[9px] ${
                            isListing ? "bg-blue-50 text-blue-700 border-blue-100" : "bg-amber-50 text-amber-700 border-amber-100"
                          }`}
                        >
                          {isListing ? "Listing Request" : "Inquiry"}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4">
                        {inquiry.properties ? (
                          <div className="flex items-center gap-2 text-xs font-bold text-foreground/60">
                            <Building2 size={14} className="text-amber-500" />
                            <span className="max-w-[200px] truncate">{inquiry.properties.title}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">General</span>
                        )}
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="text-xs font-medium text-muted-foreground">
                          {format(new Date(inquiry.created_at), "MMM d, h:mm a")}
                        </span>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge 
                          className={`rounded-lg py-1 px-2.5 font-bold uppercase tracking-tighter text-[9px] ${
                            inquiry.status === "completed" 
                              ? "bg-green-50 text-green-700 border-green-100 hover:bg-green-50" 
                              : "bg-orange-50 text-orange-700 border-orange-100 hover:bg-orange-50 underline decoration-2 underline-offset-4"
                          }`}
                        >
                          {inquiry.status === "completed" ? "Responded" : "Pending"}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4 text-right">
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-secondary rounded-lg">
                          <ArrowRight size={16} className="text-muted-foreground" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="py-20 text-center text-muted-foreground font-medium">
                    No inquiries found matching your criteria.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={!!selectedInquiry} onOpenChange={(open) => !open && setSelectedInquiry(null)}>
        <DialogContent className="max-w-2xl bg-white rounded-2xl border-muted shadow-2xl p-0 overflow-hidden">
          {selectedInquiry && (
            <>
              <div className="bg-[#0d1117] p-8 text-white">
                <div className="flex items-start justify-between mb-6">
                  <Badge 
                    className={`rounded-lg py-1 px-3 font-bold uppercase tracking-widest text-[10px] bg-white/10 text-white border-white/20`}
                  >
                    {selectedInquiry.message.includes("[LISTING REQUEST]") ? "Listing Request" : "Property Inquiry"}
                  </Badge>
                  <span className="text-xs font-bold text-white/40 uppercase tracking-widest">
                    {format(new Date(selectedInquiry.created_at), "MMMM d, yyyy 'at' h:mm a")}
                  </span>
                </div>
                <h2 className="text-3xl font-black uppercase tracking-tight mb-2">{selectedInquiry.name}</h2>
                <div className="flex flex-wrap gap-4 text-sm font-bold text-white/60">
                  <div className="flex items-center gap-2 hover:text-white transition-colors">
                    <Mail size={16} className="text-amber-500" />
                    {selectedInquiry.email}
                  </div>
                  <div className="flex items-center gap-2 hover:text-white transition-colors">
                    <Phone size={16} className="text-amber-500" />
                    {selectedInquiry.phone}
                  </div>
                </div>
              </div>

              <div className="p-8 space-y-8">
                {selectedInquiry.properties && (
                  <div className="bg-secondary/30 p-4 rounded-xl border border-muted flex items-center justify-between group cursor-pointer hover:bg-secondary/50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-white border border-muted flex items-center justify-center shrink-0">
                        <Building2 size={24} className="text-amber-500" />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-foreground/40 mb-1">Inquiring About</p>
                        <p className="text-sm font-bold text-foreground">{selectedInquiry.properties.title}</p>
                      </div>
                    </div>
                    <ArrowRight size={18} className="text-muted-foreground group-hover:text-amber-500 transition-colors" />
                  </div>
                )}

                {(() => {
                  if (selectedInquiry.message.includes("[LISTING REQUEST]")) {
                    try {
                      const jsonStr = selectedInquiry.message.replace("[LISTING REQUEST] ", "");
                      const data = JSON.parse(jsonStr);
                      return (
                        <div className="space-y-6">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            {data.propertyType && (
                              <div className="bg-secondary/20 p-3 rounded-xl border border-muted">
                                <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mb-1">Type</p>
                                <p className="text-xs font-bold text-foreground">{data.propertyType}</p>
                              </div>
                            )}
                            {data.location && (
                              <div className="bg-secondary/20 p-3 rounded-xl border border-muted">
                                <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mb-1">Location</p>
                                <p className="text-xs font-bold text-foreground">{data.location}</p>
                              </div>
                            )}
                            {data.price && (
                              <div className="bg-secondary/20 p-3 rounded-xl border border-muted">
                                <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mb-1">Price</p>
                                <p className="text-xs font-bold text-foreground">{data.price}</p>
                              </div>
                            )}
                            {data.sqft && (
                              <div className="bg-secondary/20 p-3 rounded-xl border border-muted">
                                <p className="text-[10px] font-bold text-foreground/40 uppercase tracking-widest mb-1">Size</p>
                                <p className="text-xs font-bold text-foreground">{data.sqft} SqFt</p>
                              </div>
                            )}
                          </div>

                          <div>
                            <h4 className="text-[10px] font-bold tracking-[0.4em] uppercase text-foreground/30 mb-4 flex items-center gap-3">
                              Description
                              <span className="flex-1 h-px bg-muted" />
                            </h4>
                            <div className="bg-secondary/20 p-4 rounded-xl border border-muted text-sm text-foreground/70 italic">
                              "{data.description}"
                            </div>
                          </div>

                          {data.images && data.images.length > 0 && (
                            <div>
                              <h4 className="text-[10px] font-bold tracking-[0.4em] uppercase text-foreground/30 mb-4 flex items-center gap-3">
                                Property Gallery ({data.images.length})
                                <span className="flex-1 h-px bg-muted" />
                              </h4>
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {data.images.filter((url: unknown): url is string => typeof url === "string" && isSafeHttpUrl(url)).map((url: string, i: number) => (
                                  <a 
                                    key={i} 
                                    href={url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="aspect-square rounded-xl border border-muted overflow-hidden relative group cursor-zoom-in"
                                  >
                                    <img src={url} alt={`Property ${i+1}`} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center transition-all">
                                      <ExternalLink size={20} className="text-white opacity-0 group-hover:opacity-100" />
                                    </div>
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    } catch (e) {
                      return (
                        <div className="bg-secondary/20 p-6 rounded-2xl border border-muted whitespace-pre-wrap text-[15px] leading-relaxed text-foreground/80 font-medium italic">
                          "{selectedInquiry.message}"
                        </div>
                      );
                    }
                  }
                  
                  return (
                    <div>
                      <h4 className="text-[10px] font-bold tracking-[0.4em] uppercase text-foreground/30 mb-4 flex items-center gap-3">
                        Message Content
                        <span className="flex-1 h-px bg-muted" />
                      </h4>
                      <div className="bg-secondary/20 p-6 rounded-2xl border border-muted whitespace-pre-wrap text-[15px] leading-relaxed text-foreground/80 font-medium italic">
                        "{selectedInquiry.message}"
                      </div>
                    </div>
                  );
                })()}

                <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white pt-4">
                  <div className="flex gap-3 w-full sm:w-auto">
                    {selectedInquiry.status === "pending" ? (
                      <Button 
                        onClick={() => updateStatusMutation.mutate({ id: selectedInquiry.id, status: "completed" })}
                        className="flex-1 sm:flex-none h-12 px-8 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold uppercase tracking-widest text-[11px] gap-2"
                      >
                        <CheckCircle2 size={16} /> Mark as Responded
                      </Button>
                    ) : (
                      <Button 
                        variant="outline"
                        onClick={() => updateStatusMutation.mutate({ id: selectedInquiry.id, status: "pending" })}
                        className="flex-1 sm:flex-none h-12 px-8 rounded-xl border-muted text-foreground/60 font-bold uppercase tracking-widest text-[11px] hover:bg-secondary"
                      >
                        Re-open Inquiry
                      </Button>
                    )}
                  </div>
                  <Button 
                    variant="ghost" 
                    onClick={() => {
                      if(confirm("Are you sure you want to delete this inquiry?")) {
                        deleteMutation.mutate(selectedInquiry.id);
                      }
                    }}
                    className="w-full sm:w-auto h-12 px-8 rounded-xl text-red-600 hover:bg-red-50 hover:text-red-700 font-bold uppercase tracking-widest text-[11px] gap-2"
                  >
                    <Trash2 size={16} /> Delete Inquiry
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
