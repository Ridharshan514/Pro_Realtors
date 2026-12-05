import { describe, expect, it } from "vitest";
import { filterProperties, normalizeSearchText } from "./propertyFilters";
import type { Property } from "@/hooks/useProperties";

const mockProperties: Property[] = [
  {
    id: "p-1",
    img_url: null,
    images: null,
    title: "Modern Apartment in Colombo 03",
    price: "Rs. 280,000/mo",
    price_value: 280000,
    beds: 2,
    baths: 2,
    sqft: "1,150",
    location: "Colombo 03",
    category: "apartments",
    tag: "For Rent",
    description: "Sea-view apartment with rooftop pool and gym.",
    features: ["Swimming Pool"],
    is_featured: true,
    is_recent_listing: true,
    created_at: "2026-01-01T00:00:00Z",
    floors: null,
    land_size: null,
    video_url: null,
    contact: null,
    is_sold: false,
  },
  {
    id: "p-2",
    img_url: null,
    images: null,
    title: "Executive Residence in Nugegoda",
    price: "Rs. 185,000,000",
    price_value: 185000000,
    beds: 5,
    baths: 5,
    sqft: "5,200",
    location: "Nugegoda",
    category: "houses",
    tag: "For Sale",
    description: "Spacious family home with solar power and landscaped garden.",
    features: ["Solar Power"],
    is_featured: true,
    is_recent_listing: true,
    created_at: "2026-01-02T00:00:00Z",
    floors: "2",
    land_size: "12 Perches",
    video_url: null,
    contact: null,
    is_sold: false,
  },
  {
    id: "p-3",
    img_url: null,
    images: null,
    title: "Commercial Office Floor",
    price: "Rs. 650,000/mo",
    price_value: 650000,
    beds: 0,
    baths: 2,
    sqft: "2,400",
    location: "Colombo 02",
    category: "commercial",
    tag: "For Rent",
    description: "Grade-A office space with central AC.",
    features: ["Central AC"],
    is_featured: false,
    is_recent_listing: true,
    created_at: "2026-01-03T00:00:00Z",
    floors: null,
    land_size: null,
    video_url: null,
    contact: null,
    is_sold: false,
  },
];

const defaultCriteria = {
  category: "all" as const,
  searchQuery: "",
  minPrice: "any",
  maxPrice: "any",
  status: "all",
  beds: "any",
};

describe("normalizeSearchText", () => {
  it("lowercases, strips diacritics, and normalizes punctuation/whitespace", () => {
    expect(normalizeSearchText("  Colombo-03,  Café! ")).toBe("colombo 03 cafe");
  });

  it("handles null and undefined safely", () => {
    expect(normalizeSearchText(null)).toBe("");
    expect(normalizeSearchText(undefined)).toBe("");
  });
});

describe("filterProperties", () => {
  it("returns all properties when default criteria are used", () => {
    expect(filterProperties(mockProperties, defaultCriteria)).toHaveLength(3);
  });

  it("filters by category", () => {
    const result = filterProperties(mockProperties, {
      ...defaultCriteria,
      category: "houses",
    });
    expect(result.map((p) => p.id)).toEqual(["p-2"]);
  });

  it("filters by transaction status case-insensitively", () => {
    const result = filterProperties(mockProperties, {
      ...defaultCriteria,
      status: "for rent",
    });
    expect(result.map((p) => p.id)).toEqual(["p-1", "p-3"]);
  });

  it("matches search text across title, location, and description", () => {
    expect(
      filterProperties(mockProperties, { ...defaultCriteria, searchQuery: "rooftop pool" }).map(
        (p) => p.id,
      ),
    ).toEqual(["p-1"]);

    expect(
      filterProperties(mockProperties, { ...defaultCriteria, searchQuery: "NUGEGODA" }).map(
        (p) => p.id,
      ),
    ).toEqual(["p-2"]);
  });

  it("filters by minimum and maximum price bounds", () => {
    const result = filterProperties(mockProperties, {
      ...defaultCriteria,
      minPrice: "200000",
      maxPrice: "500000",
    });
    expect(result.map((p) => p.id)).toEqual(["p-1"]);
  });

  it("filters by minimum bedroom count", () => {
    const result = filterProperties(mockProperties, {
      ...defaultCriteria,
      beds: "3",
    });
    expect(result.map((p) => p.id)).toEqual(["p-2"]);
  });
});
