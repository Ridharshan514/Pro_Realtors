import type { Category, Property } from "@/hooks/useProperties";

export interface PropertyFilterCriteria {
  category: Category;
  searchQuery: string;
  minPrice: string;
  maxPrice: string;
  status: string;
  beds: string;
}

export function normalizeSearchText(value: string | null | undefined): string {
  return (value ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

export function filterProperties(
  properties: Property[],
  criteria: PropertyFilterCriteria,
): Property[] {
  const normalizedQuery = normalizeSearchText(criteria.searchQuery);
  const minPriceValue = criteria.minPrice === "any" ? null : parseInt(criteria.minPrice, 10);
  const maxPriceValue = criteria.maxPrice === "any" ? null : parseInt(criteria.maxPrice, 10);
  const minBedsValue = criteria.beds === "any" ? null : parseInt(criteria.beds, 10);

  return properties.filter((property) => {
    const matchesCategory =
      criteria.category === "all" || property.category === criteria.category;

    const matchesSearch =
      normalizedQuery === "" ||
      normalizeSearchText(property.title).includes(normalizedQuery) ||
      normalizeSearchText(property.location).includes(normalizedQuery) ||
      normalizeSearchText(property.description).includes(normalizedQuery);

    const matchesMinPrice =
      minPriceValue === null || Number.isNaN(minPriceValue) || property.price_value >= minPriceValue;

    const matchesMaxPrice =
      maxPriceValue === null || Number.isNaN(maxPriceValue) || property.price_value <= maxPriceValue;

    const matchesStatus =
      criteria.status === "all" ||
      property.tag.toLowerCase() === criteria.status.toLowerCase();

    const matchesBeds =
      minBedsValue === null || Number.isNaN(minBedsValue) || property.beds >= minBedsValue;

    return (
      matchesCategory &&
      matchesSearch &&
      matchesMinPrice &&
      matchesMaxPrice &&
      matchesStatus &&
      matchesBeds
    );
  });
}
