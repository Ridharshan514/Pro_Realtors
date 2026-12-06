import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isSafeHttpUrl(value: string | null | undefined): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function formatPriceDisplay(price: string): string {
  if (!price) return "";
  
  // Normalize by removing Rs/₨ and extra spaces
  const clean = price.replace(/^(Rs\.?|₨)\s*/i, '').trim();
  
  // If it already has commas, just return it normalized
  if (clean.includes(',')) return `Rs. ${clean}`;

  // Use a regex to find the numeric part at the beginning and the rest
  // This handles cases like "79000000", "350000/mo", "2.5M"
  const match = clean.match(/^([\d,.]+)(.*)$/);
  if (match) {
    const numStr = match[1].replace(/,/g, '');
    const suffix = match[2];
    
    const num = parseFloat(numStr);
    if (!isNaN(num)) {
      // Format the number with commas
      const formattedNum = new Intl.NumberFormat('en-LK', {
        maximumFractionDigits: 2,
        minimumFractionDigits: 0
      }).format(num);
      
      return `Rs. ${formattedNum}${suffix}`;
    }
  }

  return `Rs. ${clean}`;
}
