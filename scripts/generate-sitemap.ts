// Generates public/sitemap.xml from static routes and (when configured via
// environment variables) active property listings from a development backend.

import { writeFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = process.env.VITE_SITE_URL || "https://example.com";
const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: string;
}

const staticEntries: SitemapEntry[] = [
  { path: "/", changefreq: "daily", priority: "1.0" },
  { path: "/properties", changefreq: "daily", priority: "0.9" },
  { path: "/company", changefreq: "monthly", priority: "0.7" },
  { path: "/contact", changefreq: "monthly", priority: "0.7" },
  { path: "/list-property", changefreq: "monthly", priority: "0.6" },
];

async function fetchProperties(): Promise<SitemapEntry[]> {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.info("[sitemap] Backend env vars not set; generating static routes only.");
    return [];
  }

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/properties?select=id,updated_at&is_sold=eq.false&order=updated_at.desc`,
      {
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
      },
    );
    if (!res.ok) {
      console.warn(`[sitemap] property fetch failed: ${res.status}`);
      return [];
    }
    const rows = (await res.json()) as { id: string; updated_at: string }[];
    return rows.map((r) => ({
      path: `/property/${r.id}`,
      lastmod: r.updated_at.slice(0, 10),
      changefreq: "weekly" as const,
      priority: "0.8",
    }));
  } catch (err) {
    console.warn("[sitemap] property fetch error:", err);
    return [];
  }
}

function serialize(entries: SitemapEntry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
    ``,
  ].join("\n");
}

(async () => {
  const dynamic = await fetchProperties();
  const all = [...staticEntries, ...dynamic];
  writeFileSync(resolve("public/sitemap.xml"), serialize(all));
  console.log(`[sitemap] wrote ${all.length} URLs (${dynamic.length} dynamic)`);
})();
