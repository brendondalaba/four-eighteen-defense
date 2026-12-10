import type { APIRoute } from "astro";
import { site } from "@/data/site";

// Pages that shouldn't be indexed.
const EXCLUDED = new Set([
  "/404/",
  "/contact-us/thanks/",
  "/contact-us/error/",
]);

// Every page in src/pages becomes a URL, written the way the canonical tags write it (trailing slash).
const paths = Object.keys(import.meta.glob("./**/*.astro"))
  .map(file =>
    file
      .slice(1)
      .replace(/(index)?\.astro$/, "")
      .replace(/\/?$/, "/")
  )
  .filter(path => !EXCLUDED.has(path))
  .sort();

export const GET: APIRoute = () => {
  const urls = paths
    .map(path => `  <url><loc>${new URL(path, site.url).href}</loc></url>`)
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
