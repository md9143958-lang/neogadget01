import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { catalogFetchers } from "@/lib/products";

const BASE_URL = "";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const staticPaths = [
          "/", "/shop", "/categories", "/flash-sale", "/cart", "/checkout",
          "/track-order", "/wishlist", "/about", "/contact", "/faq",
          "/privacy", "/terms", "/return-policy", "/shipping-policy",
        ];
        let productPaths: string[] = [];
        try {
          const products = await catalogFetchers.fetchProducts();
          productPaths = products.map((p) => `/products/${p.slug}`);
        } catch (e) {
          console.error("sitemap: failed to load products", e);
        }
        const all = [...staticPaths, ...productPaths];
        const urls = all.map((p) => `  <url><loc>${BASE_URL}${p}</loc><changefreq>weekly</changefreq></url>`).join("\n");
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
        return new Response(xml, { headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" } });
      },
    },
  },
});
