import property1 from "@/assets/property-1.jpg";
import property2 from "@/assets/property-2.jpg";
import property3 from "@/assets/property-3.jpg";

export type Category = "all" | "apartments" | "houses" | "commercial" | "lands";

export interface Property {
  id: string;
  img: string;
  title: string;
  price: string;
  priceValue: number;
  beds: number;
  baths: number;
  sqft: string;
  location: string;
  category: Category;
  tag: string;
  description?: string;
  features?: string[];
}

// Fictional sample listings for local portfolio demonstration only.
// Production listings are stored in the private backend database.
export const properties: Property[] = [
  {
    id: "demo-1",
    img: property1,
    title: "Sample Modern 2-Bedroom Apartment in Colombo 03",
    price: "₨280,000/mo",
    priceValue: 280000,
    beds: 2,
    baths: 2,
    sqft: "1,150",
    location: "Colombo 03",
    category: "apartments",
    tag: "For Rent",
    description:
      "Illustrative portfolio listing showcasing an urban apartment layout with contemporary finishes, rooftop amenities, and 24-hour security.",
    features: ["24/7 Security", "Swimming Pool", "Gymnasium", "Backup Generator", "AC", "Hot Water"],
  },
  {
    id: "demo-2",
    img: property2,
    title: "Sample 4-Bedroom Family Residence in Pelawatta",
    price: "₨320,000/mo",
    priceValue: 320000,
    beds: 4,
    baths: 4,
    sqft: "3,800",
    location: "Pelawatta",
    category: "houses",
    tag: "For Rent",
    description:
      "Illustrative portfolio listing representing a suburban family residence with landscaped garden, modern kitchen, and covered parking.",
    features: ["Garden", "CCTV", "Remote Gate", "Modern Kitchen", "Balcony"],
  },
  {
    id: "demo-3",
    img: property3,
    title: "Sample Executive Residence in Nugegoda",
    price: "₨185,000,000",
    priceValue: 185000000,
    beds: 5,
    baths: 5,
    sqft: "5,200",
    location: "Nugegoda",
    category: "houses",
    tag: "For Sale",
    description:
      "Illustrative portfolio listing demonstrating a multi-story residential property with spacious living areas and terrace views.",
    features: ["Double Garage", "Solar Power", "Rooftop Terrace", "Pantry & Wet Kitchen"],
  },
  {
    id: "demo-4",
    img: property1,
    title: "Sample Commercial Office Floor in Colombo 02",
    price: "₨650,000/mo",
    priceValue: 650000,
    beds: 0,
    baths: 2,
    sqft: "2,400",
    location: "Colombo 02",
    category: "commercial",
    tag: "For Rent",
    description:
      "Illustrative portfolio listing for a grade-A commercial office space with central air conditioning and dedicated parking bays.",
    features: ["Central AC", "Elevator Access", "Backup Generator", "24/7 Security"],
  },
];
