import { describe, expect, it } from "vitest";
import { cn, formatPriceDisplay, isSafeHttpUrl } from "./utils";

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

describe("isSafeHttpUrl", () => {
  it("allows http and https URLs", () => {
    expect(isSafeHttpUrl("https://example.com/photo.jpg")).toBe(true);
    expect(isSafeHttpUrl("http://example.com/video")).toBe(true);
  });

  it("rejects javascript:, data:, empty, and malformed URLs", () => {
    expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpUrl("data:text/html,<script>alert(1)</script>")).toBe(false);
    expect(isSafeHttpUrl("")).toBe(false);
    expect(isSafeHttpUrl(null)).toBe(false);
    expect(isSafeHttpUrl("not a url")).toBe(false);
  });
});
