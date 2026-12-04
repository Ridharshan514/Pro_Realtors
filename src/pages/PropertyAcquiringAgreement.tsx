import { FormEvent, PointerEvent, useEffect, useMemo, useRef, useState } from "react";
import { Check, Eraser, FileCheck2, Mail, MapPin, Phone, Printer, ShieldCheck } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type AgreementData = {
  serial: string;
  ownerTitle: string;
  ownerName: string;
  phone: string;
  email: string;
  nic: string;
  ownerAddress: string;
  propertyType: string;
  transaction: string;
  propertyAddress: string;
  floorDetails: string;
  landExtent: string;
  squareFeet: string;
  assessmentNo: string;
  askingPrice: string;
  documentStatus: string;
  rooms: string;
  parking: string;
  mortgage: string;
  facilities: string;
  remarks: string;
  agencyType: string;
  startDate: string;
  endDate: string;
};

const emptyAgreement: AgreementData = {
  serial: "",
  ownerTitle: "Mr.",
  ownerName: "",
  phone: "",
  email: "",
  nic: "",
  ownerAddress: "",
  propertyType: "House",
  transaction: "Sell",
  propertyAddress: "",
  floorDetails: "",
  landExtent: "",
  squareFeet: "",
  assessmentNo: "",
  askingPrice: "",
  documentStatus: "",
  rooms: "",
  parking: "",
  mortgage: "No",
  facilities: "",
  remarks: "",
  agencyType: "Open agency",
  startDate: "",
  endDate: "",
};

const fieldClass = "h-11 border-border bg-card text-foreground focus-visible:ring-primary";

const digitsOnly = (value: string) => value.replace(/[^\d]/g, "");
const phoneChars = (value: string) => value.replace(/[^\d+\s-]/g, "");
const groupDigits = (value: string) => {
  const digits = digitsOnly(value);
  return digits ? digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "";
};

type NumericMode = "digits" | "phone" | "money";

const sanitizeNumeric = (mode: NumericMode, value: string) => {
  if (mode === "phone") return phoneChars(value).slice(0, 20);
  if (mode === "money") return groupDigits(value).slice(0, 20);
  return digitsOnly(value).slice(0, 10);
};

type FieldCommon = {
  data: AgreementData;
  update: (key: keyof AgreementData, value: string) => void;
  label: string;
  name: keyof AgreementData;
};

const Field = ({ data, update, label, name, placeholder = "Enter details", type = "text", numeric, prefix }: FieldCommon & {
  placeholder?: string; type?: string; numeric?: NumericMode; prefix?: string;
}) => (
  <label className="space-y-2 text-sm font-medium text-foreground">
    <span>{label}</span>
    <div className="relative">
      {prefix && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">{prefix}</span>
      )}
      <Input
        type={type}
        inputMode={numeric ? (numeric === "phone" ? "tel" : "numeric") : undefined}
        value={data[name]}
        onChange={(event) => update(name, numeric ? sanitizeNumeric(numeric, event.target.value) : event.target.value)}
        onKeyDown={(event) => {
          if (!numeric || event.key.length > 1 || event.ctrlKey || event.metaKey) return;
          const allowed = numeric === "phone" ? /[\d+\s-]/ : /\d/;
          if (!allowed.test(event.key)) event.preventDefault();
        }}
        placeholder={placeholder}
        className={`${fieldClass}${prefix ? " pl-11" : ""}`}
      />
    </div>
  </label>
);

const SelectField = ({ data, update, label, name, options }: FieldCommon & { options: string[] }) => (
  <label className="space-y-2 text-sm font-medium text-foreground">
    <span>{label}</span>
    <select
      value={data[name]}
      onChange={(event) => update(name, event.target.value)}
      className="h-11 w-full rounded-md border border-border bg-card px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
    >
      {options.map((option) => <option key={option}>{option}</option>)}
    </select>
  </label>
);

const SignaturePad = ({ onChange }: { onChange: (signature: string) => void }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const hasInkRef = useRef(false);

  const prepareCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.max(window.devicePixelRatio || 1, 1);
    const previous = hasInkRef.current ? canvas.toDataURL("image/png") : "";
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(rect.height * ratio);
    const context = canvas.getContext("2d");
    if (!context) return;
    context.scale(ratio, ratio);
    context.lineCap = "round";
    context.lineJoin = "round";
    context.lineWidth = 2.25;
    context.strokeStyle = "hsl(220 20% 10%)";
    if (previous) {
      const image = new Image();
      image.onload = () => context.drawImage(image, 0, 0, rect.width, rect.height);
      image.src = previous;
    }
  };

  useEffect(() => {
    prepareCanvas();
    const handleResize = () => prepareCanvas();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const startDrawing = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    event.preventDefault();
    const { x, y } = point(event);
    context.beginPath();
    context.moveTo(x, y);
    drawingRef.current = true;
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch {
      // Pointer capture is a nice-to-have; drawing continues without it
    }
  };

  const draw = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    event.preventDefault();
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const { x, y } = point(event);
    context.lineTo(x, y);
    context.stroke();
    hasInkRef.current = true;
  };

  const finishDrawing = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    try {
      canvasRef.current?.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore when capture was never acquired
    }
    const canvas = canvasRef.current;
    if (canvas && hasInkRef.current) onChange(canvas.toDataURL("image/png"));
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    hasInkRef.current = false;
    onChange("");
  };

  return (
    <div className="mt-6 max-w-xl">
      <div className="mb-2 flex items-center justify-between gap-4">
        <span className="text-sm font-medium">Your signature</span>
        <Button type="button" variant="ghost" size="sm" onClick={clear} className="h-8 gap-2 text-muted-foreground">
          <Eraser size={15} /> Clear
        </Button>
      </div>
      <div className="relative overflow-hidden rounded-md border border-border bg-card">
        <canvas
          ref={canvasRef}
          aria-label="Signature pad"
          className="block h-40 w-full cursor-crosshair touch-none"
          onPointerDown={startDrawing}
          onPointerMove={draw}
          onPointerUp={finishDrawing}
          onPointerCancel={finishDrawing}
        />
        <span className="pointer-events-none absolute bottom-3 left-4 text-xs text-muted-foreground/60">Sign above this line</span>
        <span className="pointer-events-none absolute bottom-7 left-4 right-4 border-b border-border" />
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Use your finger, mouse, trackpad or stylus.</p>
    </div>
  );
};

const PropertyAcquiringAgreement = () => {
  const [searchParams] = useSearchParams();
  const initialData = useMemo(() => {
    const data = { ...emptyAgreement };
    (Object.keys(data) as Array<keyof AgreementData>).forEach((key) => {
      const value = searchParams.get(key);
      if (value) data[key] = value;
    });
    return data;
  }, [searchParams]);
  const [data, setData] = useState(initialData);
  const [signerName, setSignerName] = useState("");
  const [signature, setSignature] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [acceptedAt, setAcceptedAt] = useState<Date | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = "Property Acquiring Agreement | Pro Realtors";
    const meta = document.querySelector('meta[name="robots"]') ?? document.createElement("meta");
    meta.setAttribute("name", "robots");
    meta.setAttribute("content", "noindex, nofollow, noarchive");
    if (!meta.parentNode) document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const update = (key: keyof AgreementData, value: string) => {
    setData((current) => ({ ...current, [key]: value }));
  };

  const acceptAgreement = async (event: FormEvent) => {
    event.preventDefault();
    if (!signerName.trim() || !signature || !agreed) return;
    setSaving(true);
    const submittedAt = new Date();
    const { error } = await supabase
      .from("property_agreements")
      .insert({
        serial: data.serial || null,
        owner_title: data.ownerTitle,
        owner_name: data.ownerName || signerName.trim(),
        phone: data.phone || null,
        email: data.email || null,
        nic: data.nic || null,
        owner_address: data.ownerAddress || null,
        property_type: data.propertyType,
        transaction_type: data.transaction,
        property_address: data.propertyAddress || null,
        floor_details: data.floorDetails || null,
        land_extent: data.landExtent || null,
        square_feet: data.squareFeet || null,
        assessment_no: data.assessmentNo || null,
        asking_price: data.askingPrice || null,
        document_status: data.documentStatus || null,
        rooms: data.rooms || null,
        parking: data.parking || null,
        mortgage: data.mortgage,
        facilities: data.facilities || null,
        remarks: data.remarks || null,
        agency_type: data.agencyType,
        start_date: data.startDate || null,
        end_date: data.endDate || null,
        signer_name: signerName.trim(),
        signature_data_url: signature,
        accepted_at: submittedAt.toISOString(),
      });

    if (error) {
      setSaving(false);
      toast.error(error.message || "Could not submit the agreement. Please try again.");
      return;
    }

    try {
      await supabase.functions.invoke("send-transactional-email", {
        body: {
          templateName: "agreement-submitted",
          templateData: {
            serial: data.serial,
            ownerName: data.ownerName || signerName.trim(),
            phone: data.phone,
            email: data.email,
            propertyType: data.propertyType,
            transaction: data.transaction,
            propertyAddress: data.propertyAddress,
            askingPrice: data.askingPrice,
            agencyType: data.agencyType,
            signerName: signerName.trim(),
            acceptedAt: submittedAt.toLocaleString("en-LK"),
          },
        },
      });
    } catch {
      // Notification failure must not block acceptance
    }

    setSaving(false);
    setAcceptedAt(submittedAt);
    toast.success("Agreement submitted to Pro Realtors.");
  };

  const commissionText = data.transaction === "Rent"
    ? "one month’s final agreed rental fee"
    : "three percent (3%) of the final sale value";

  return (
    <main className="min-h-screen bg-secondary/70 px-4 py-6 text-foreground sm:px-6 sm:py-10 print:bg-card print:p-0">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between print:mb-4">
          <img src="/logo.png" alt="Pro Realtors" className="h-16 w-auto self-start object-contain sm:h-20" />
          <div className="space-y-2 text-sm text-muted-foreground sm:text-right">
            <p className="flex items-center gap-2 sm:justify-end"><MapPin size={15} className="text-primary" />Colombo 05, Sri Lanka</p>
            <p className="flex items-center gap-2 sm:justify-end"><Phone size={15} className="text-primary" />+94 XX XXX XXXX</p>
            <p className="flex items-center gap-2 sm:justify-end"><Mail size={15} className="text-primary" />contact@example.com</p>
          </div>
        </header>

        <section className="overflow-hidden rounded-lg border border-border bg-card shadow-sm print:border-0 print:shadow-none">
          <div className="bg-foreground px-6 py-8 text-background sm:px-10">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase text-primary">Property acquiring agreement</p>
                <h1 className="text-3xl font-semibold sm:text-4xl">Authorisation to market your property</h1>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-background/70">Review the property details and agency terms below. Complete the required information and accept to confirm your authorisation.</p>
              </div>
              <label className="w-full max-w-48 space-y-2 text-xs font-semibold uppercase text-background/60">
                <span>Serial number</span>
                <Input value={data.serial} onChange={(event) => update("serial", event.target.value)} placeholder="PR-000001" className="border-background/20 bg-background/10 text-background placeholder:text-background/35" />
              </label>
            </div>
          </div>

          <div className="space-y-10 p-6 sm:p-10">
            <section>
              <div className="mb-6 flex items-center gap-3 border-b border-border pb-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-accent-foreground"><FileCheck2 size={18} /></span>
                <div><p className="text-xs font-semibold uppercase text-primary">Owner</p><h2 className="text-xl font-semibold">Your details</h2></div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <SelectField data={data} update={update} label="Title" name="ownerTitle" options={["Mr.", "Mrs.", "Ms.", "Dr.", "Rev."]} />
                <Field data={data} update={update} label="Full name" name="ownerName" placeholder="Property owner’s name" />
                <Field data={data} update={update} label="NIC / Passport" name="nic" placeholder="Identity number" />
                <Field data={data} update={update} label="Contact number" name="phone" placeholder="07X XXX XXXX" type="tel" numeric="phone" />
                <Field data={data} update={update} label="Email address" name="email" placeholder="name@example.com" type="email" />
                <Field data={data} update={update} label="Residential address" name="ownerAddress" placeholder="Owner’s address" />
              </div>
            </section>

            <section>
              <div className="mb-6 flex items-center gap-3 border-b border-border pb-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-accent-foreground"><MapPin size={18} /></span>
                <div><p className="text-xs font-semibold uppercase text-primary">Property</p><h2 className="text-xl font-semibold">Property details</h2></div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <SelectField data={data} update={update} label="Purpose" name="transaction" options={["Sell", "Rent"]} />
                <SelectField data={data} update={update} label="Property type" name="propertyType" options={["Apartment", "House", "Commercial Property", "Land"]} />
                <Field data={data} update={update} label="Asking price" name="askingPrice" placeholder="25,000,000" numeric="money" prefix="Rs." />
                <div className="sm:col-span-2 lg:col-span-3"><Field data={data} update={update} label="Property address" name="propertyAddress" placeholder="Full address of the property" /></div>
                <Field data={data} update={update} label="Apartment floor / number of floors" name="floorDetails" numeric="digits" placeholder="e.g. 3" />
                <Field data={data} update={update} label="Land extent" name="landExtent" placeholder="e.g. 10 perches" />
                <Field data={data} update={update} label="Floor area (sq ft)" name="squareFeet" placeholder="e.g. 2400" numeric="money" />
                <Field data={data} update={update} label="Assessment number" name="assessmentNo" />
                <Field data={data} update={update} label="Number of rooms" name="rooms" numeric="digits" placeholder="e.g. 4" />
                <Field data={data} update={update} label="Parking slots" name="parking" numeric="digits" placeholder="e.g. 2" />
                <SelectField data={data} update={update} label="Mortgage bond" name="mortgage" options={["No", "Yes"]} />
                <Field data={data} update={update} label="Document status" name="documentStatus" placeholder="Deed, plan, COC, declaration…" />
                <Field data={data} update={update} label="Common facilities" name="facilities" placeholder="Gym, pool, common areas…" />
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="space-y-2 text-sm font-medium"><span>Remarks / special conditions</span><Textarea value={data.remarks} onChange={(event) => update("remarks", event.target.value)} className="min-h-28 bg-card" placeholder="Add any access, photography, viewing or property conditions" /></label>
                </div>
              </div>
            </section>

            <section>
              <div className="mb-6 flex items-center gap-3 border-b border-border pb-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-md bg-accent text-accent-foreground"><ShieldCheck size={18} /></span>
                <div><p className="text-xs font-semibold uppercase text-primary">Terms</p><h2 className="text-xl font-semibold">Agency terms</h2></div>
              </div>
              <div className="grid gap-5 sm:grid-cols-3">
                <SelectField data={data} update={update} label="Agency type" name="agencyType" options={["Open agency", "Sole agency"]} />
                <Field data={data} update={update} label="Agreement starts" name="startDate" type="date" />
                <Field data={data} update={update} label="Agreement ends" name="endDate" type="date" />
              </div>
              <div className="mt-6 rounded-md border border-primary/30 bg-accent/60 p-5 text-sm leading-7 text-foreground/80">
                <p>By authorising Pro Realtors to market and attempt to {data.transaction.toLowerCase()} the property described above, the owner agrees to pay <strong className="text-foreground">{commissionText}</strong> if the property is successfully {data.transaction === "Rent" ? "rented" : "sold"} through the efforts or introduction of Pro Realtors.</p>
                <p className="mt-3">The owner confirms that the information supplied is accurate and that they have the authority to offer the property. Marketing may include photography, video, online listing, social media promotion and sharing with prospective clients and the Pro Realtors agent network, subject to any special conditions recorded above.</p>
              </div>
            </section>

            <section className="rounded-lg border border-border bg-secondary/50 p-6 sm:p-8 print:break-inside-avoid">
              {acceptedAt ? (
                <div className="text-center">
                  <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check size={26} /></span>
                  <h2 className="text-2xl font-semibold">Agreement accepted</h2>
                  <p className="mt-2 text-muted-foreground">Accepted by <strong className="text-foreground">{signerName}</strong> on {acceptedAt.toLocaleString("en-LK")}.</p>
                  <div className="mx-auto mt-5 max-w-sm border-b border-border pb-2">
                    <img src={signature} alt={`${signerName}'s signature`} className="mx-auto h-24 max-w-full object-contain" />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">Owner’s signature</p>
                  <Button type="button" variant="outline" onClick={() => window.print()} className="mt-5"><Printer /> Print agreement</Button>
                </div>
              ) : (
                <form onSubmit={acceptAgreement}>
                  <p className="text-xs font-semibold uppercase text-primary">Acceptance</p>
                  <h2 className="mt-2 text-2xl font-semibold">Accept this agreement</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">Type your full name and confirm that you agree to the terms shown above.</p>
                  <label className="mt-6 block max-w-xl space-y-2 text-sm font-medium"><span>Your full name</span><Input value={signerName} onChange={(event) => setSignerName(event.target.value)} placeholder="Type your full legal name" className={fieldClass} /></label>
                   <SignaturePad onChange={setSignature} />
                  <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-6 text-foreground/80">
                    <Checkbox checked={agreed} onCheckedChange={(checked) => setAgreed(checked === true)} className="mt-1" />
                    <span>I have reviewed the details, confirm they are correct, and agree to the terms of this property acquiring agreement.</span>
                  </label>
                   <Button type="submit" disabled={saving || !signerName.trim() || !signature || !agreed} className="mt-6 h-11 px-6">{saving ? "Submitting…" : "Accept agreement"}</Button>
                </form>
              )}
            </section>

            <p className="text-xs leading-5 text-muted-foreground">This agreement is between the property owner named above and Pro Realtors. Acceptance confirms authorisation to market the specified property on the recorded terms. Keep a printed or saved copy for your records.</p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default PropertyAcquiringAgreement;