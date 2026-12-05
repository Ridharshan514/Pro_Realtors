import { describe, expect, it } from "vitest";
import { cn, formatPriceDisplay } from "./utils";

describe("cn", () => {
  it("merges Tailwind classes and resolves conflicts", () => {
    expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
  });
});

describe("formatPriceDisplay", () => {
  it("returns empty string for empty input", () => {
    expect(formatPriceDisplay("")).toBe("");
  });

  it("normalizes rupee symbol and preserves formatted numbers with suffix", () => {
    expect(formatPriceDisplay("₨350,000/mo")).toBe("Rs. 350,000/mo");
    expect(formatPriceDisplay("Rs. 185,000,000")).toBe("Rs. 185,000,000");
  });

  it("formats raw numeric strings with thousand separators", () => {
    expect(formatPriceDisplay("79000000")).toBe("Rs. 79,000,000");
    expect(formatPriceDisplay("350000/mo")).toBe("Rs. 350,000/mo");
  });
});
