import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { FileSignature, Search, Trash2, Printer, Phone, Mail, MapPin } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";

type Agreement = {
  id: string;
  [key: string]: string | null | undefined;
};

const Detail = ({ label, value }: { label: string; value?: string | null }) => (
  <div className="space-y-1">
    <p className="text-[10px] font-bold uppercase tracking-widest text-foreground/40">{label}</p>
    <p className="text-sm font-medium text-foreground break-words">{value || "—"}</p>
  </div>
);

export default function AgreementsManager() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState<Agreement | null>(null);

  const { data: agreements = [], isLoading } = useQuery({
    queryKey: ["admin-agreements"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("property_agreements")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Agreement[];
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("property_agreements").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-agreements"] });
      toast.success("Agreement deleted");
      setSelected(null);
    },
    onError: () => toast.error("Could not delete the agreement"),
  });

  const term = searchTerm.trim().toLowerCase();
  const filtered = agreements.filter((a) =>
    !term ||
    [a.owner_name, a.signer_name, a.phone, a.email, a.property_address, a.serial]
      .filter((value): value is string => Boolean(value))
      .some((value) => value.toLowerCase().includes(term))
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <FileSignature size={22} className="text-amber-500" /> Acquiring Agreements
          </h2>
          <p className="text-sm text-foreground/60 mt-1">Signed authorisations submitted from the private agreement page.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground/40" />
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search owner, phone, address…"
            className="pl-9"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-muted bg-white overflow-hidden">
        {isLoading ? (
          <p className="p-8 text-sm text-foreground/50">Loading agreements…</p>
        ) : filtered.length === 0 ? (
          <p className="p-8 text-sm text-foreground/50">No agreements submitted yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Owner</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Purpose</TableHead>
                  <TableHead>Asking price</TableHead>
                  <TableHead>Accepted</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((agreement) => (
                  <TableRow key={agreement.id} className="cursor-pointer" onClick={() => setSelected(agreement)}>
                    <TableCell>
                      <p className="font-bold">{agreement.owner_title} {agreement.owner_name}</p>
                      <p className="text-xs text-foreground/50">{agreement.phone || "No phone"}</p>
                    </TableCell>
                    <TableCell className="max-w-56 truncate">{agreement.property_address || "—"}</TableCell>
                    <TableCell><Badge variant="secondary">{agreement.transaction_type}</Badge></TableCell>
                    <TableCell>{agreement.asking_price ? `Rs. ${agreement.asking_price}` : "—"}</TableCell>
                    <TableCell className="text-xs text-foreground/60">
                      {agreement.accepted_at ? format(new Date(agreement.accepted_at), "dd MMM yyyy, HH:mm") : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-500 hover:bg-red-50"
                        onClick={(event) => {
                          event.stopPropagation();
                          deleteMutation.mutate(agreement.id);
                        }}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Agreement {selected?.serial ? `#${selected.serial}` : "details"}</DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3">
                <Detail label="Owner" value={`${selected.owner_title ?? ""} ${selected.owner_name ?? ""}`.trim()} />
                <Detail label="NIC / Passport" value={selected.nic} />
                <Detail label="Phone" value={selected.phone} />
                <Detail label="Email" value={selected.email} />
                <Detail label="Owner address" value={selected.owner_address} />
                <Detail label="Purpose" value={selected.transaction_type} />
                <Detail label="Property type" value={selected.property_type} />
                <Detail label="Asking price" value={selected.asking_price ? `Rs. ${selected.asking_price}` : ""} />
                <Detail label="Property address" value={selected.property_address} />
                <Detail label="Floors" value={selected.floor_details} />
                <Detail label="Land extent" value={selected.land_extent} />
                <Detail label="Floor area" value={selected.square_feet ? `${selected.square_feet} sq ft` : ""} />
                <Detail label="Assessment no" value={selected.assessment_no} />
                <Detail label="Rooms" value={selected.rooms} />
                <Detail label="Parking" value={selected.parking} />
                <Detail label="Mortgage bond" value={selected.mortgage} />
                <Detail label="Document status" value={selected.document_status} />
                <Detail label="Facilities" value={selected.facilities} />
                <Detail label="Agency type" value={selected.agency_type} />
                <Detail label="Starts" value={selected.start_date} />
                <Detail label="Ends" value={selected.end_date} />
              </div>

              <Detail label="Remarks" value={selected.remarks} />

              <div className="flex flex-wrap gap-4 text-xs text-foreground/60">
                <span className="flex items-center gap-1"><Phone size={13} /> {selected.phone || "—"}</span>
                <span className="flex items-center gap-1"><Mail size={13} /> {selected.email || "—"}</span>
                <span className="flex items-center gap-1"><MapPin size={13} /> {selected.property_address || "—"}</span>
              </div>

              <div className="rounded-xl border border-muted p-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-foreground/40 mb-3">Signature</p>
                {selected.signature_data_url ? (
                  <img src={selected.signature_data_url} alt={`${selected.signer_name} signature`} className="h-28 object-contain" />
                ) : (
                  <p className="text-sm text-foreground/50">No signature captured.</p>
                )}
                <p className="mt-2 text-xs text-foreground/60">
                  Signed by <strong>{selected.signer_name}</strong>
                  {selected.accepted_at ? ` on ${format(new Date(selected.accepted_at), "dd MMM yyyy, HH:mm")}` : ""}
                </p>
              </div>

              <Button variant="outline" onClick={() => window.print()}><Printer size={16} /> Print</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
