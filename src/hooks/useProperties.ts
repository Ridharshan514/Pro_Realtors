import { useQuery } from "@tanstack/react-query";
import { isBackendConfigured, supabase } from "@/integrations/supabase/client";
import { properties as sampleProperties } from "@/data/properties";

export type Category = "all" | "apartments" | "houses" | "commercial" | "lands";

export interface Property {
  id: string;
  img_url: string | null;
  images: string[] | null;
  title: string;
  price: string;
  price_value: number;
  beds: number;
  baths: number;
  sqft: string;
  location: string;
  category: string;
  tag: string;
  description: string | null;
  features: string[] | null;
  is_featured: boolean;
  is_recent_listing: boolean;
  created_at: string;
  floors: string | null;
  land_size: string | null;
  video_url: string | null;
  contact: string | null;
  is_sold: boolean;
}

const demoProperties: Property[] = sampleProperties.map((item, idx) => ({
  id: item.id,
  img_url: item.img,
  images: [item.img],
  title: item.title,
  price: item.price,
  price_value: item.priceValue,
  beds: item.beds,
  baths: item.baths,
  sqft: item.sqft,
  location: item.location,
  category: item.category,
  tag: item.tag,
  description: item.description ?? null,
  features: item.features ?? null,
  is_featured: idx < 3,
  is_recent_listing: true,
  created_at: new Date(2026, 0, idx + 1).toISOString(),
  floors: item.category === "houses" ? "2" : null,
  land_size: item.category === "houses" ? "12 Perches" : null,
  video_url: null,
  contact: "+94 XX XXX XXXX",
  is_sold: false,
}));

export function useProperties() {
  return useQuery({
    queryKey: ["properties"],
    queryFn: async () => {
      if (!isBackendConfigured) {
        return demoProperties;
      }

      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Property[];
    },
    staleTime: 5 * 60 * 1000,
  });
}
