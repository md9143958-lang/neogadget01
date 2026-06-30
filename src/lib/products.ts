// Storefront catalog — fully database-driven.
// All product/category/brand data comes from Supabase tables.
// React Query caches reads, and a realtime subscription (wired in __root.tsx)
// invalidates the cache whenever the admin adds, edits, or deletes records.

import { useEffect, useMemo } from "react";
import { useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type Product = {
  slug: string;
  name: string;
  brand: string;
  category: string;
  image: string;
  price: number;
  regularPrice: number;
  rating: number;
  reviews: number;
  inStock: boolean;
  tags?: string[];
  description?: string;
};

export type Category = { slug: string; name: string; emoji: string; image?: string | null };
export type Brand = { slug: string; name: string; logo?: string | null };

const PLACEHOLDER_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='%23f3f4f6'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='18' fill='%239ca3af'>No image</text></svg>`,
  );

function resolveImage(images: unknown): string {
  if (!Array.isArray(images) || images.length === 0) return PLACEHOLDER_IMG;
  const first = images[0];
  if (typeof first !== "string" || !first) return PLACEHOLDER_IMG;
  return first;
}

type DbProduct = {
  slug: string;
  name: string;
  brand: string | null;
  category_slug: string | null;
  price: number | string;
  regular_price: number | string;
  rating: number | string | null;
  reviews: number | null;
  in_stock: boolean;
  stock: number | null;
  visible: boolean;
  tags: string[] | null;
  images: unknown;
  description: string | null;
  short_description: string | null;
};

function mapProduct(r: DbProduct): Product {
  return {
    slug: r.slug,
    name: r.name,
    brand: r.brand ?? "",
    category: r.category_slug ?? "",
    image: resolveImage(r.images),
    price: Number(r.price ?? 0),
    regularPrice: Number(r.regular_price ?? 0),
    rating: Number(r.rating ?? 0),
    reviews: Number(r.reviews ?? 0),
    inStock: !!r.in_stock && (r.stock == null || Number(r.stock) > 0),
    tags: r.tags ?? [],
    description: r.description ?? r.short_description ?? "",
  };
}

// ---------- Fetchers ----------
async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("slug,name,brand,category_slug,price,regular_price,rating,reviews,in_stock,stock,visible,tags,images,description,short_description,sort_order,created_at")
    .eq("visible", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((r) => mapProduct(r as unknown as DbProduct));
}

async function fetchCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from("categories")
    .select("slug,name,emoji,image_url,visible,sort_order")
    .eq("visible", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((c) => ({
    slug: c.slug as string,
    name: c.name as string,
    emoji: (c.emoji as string) ?? "🛍️",
    image: (c.image_url as string) ?? null,
  }));
}

async function fetchBrands(): Promise<Brand[]> {
  const { data, error } = await supabase
    .from("brands")
    .select("slug,name,logo_url,visible,sort_order")
    .eq("visible", true)
    .order("sort_order", { ascending: true });
  if (error) throw error;
  return (data ?? []).map((b) => ({
    slug: b.slug as string,
    name: b.name as string,
    logo: (b.logo_url as string) ?? null,
  }));
}

// ---------- React Query hooks ----------
const KEYS = {
  products: ["catalog", "products"] as const,
  categories: ["catalog", "categories"] as const,
  brands: ["catalog", "brands"] as const,
};

export function useProducts() {
  return useQuery({ queryKey: KEYS.products, queryFn: fetchProducts, staleTime: 60_000 });
}
export function useCategories() {
  return useQuery({ queryKey: KEYS.categories, queryFn: fetchCategories, staleTime: 5 * 60_000 });
}
export function useBrands() {
  return useQuery({ queryKey: KEYS.brands, queryFn: fetchBrands, staleTime: 5 * 60_000 });
}

export function useProduct(slug: string) {
  const q = useProducts();
  const product = useMemo(() => q.data?.find((p) => p.slug === slug) ?? null, [q.data, slug]);
  return { ...q, product };
}

/** Subscribe to realtime catalog changes and invalidate caches. Mount once in __root. */
export function useCatalogRealtime() {
  const qc = useQueryClient();
  useEffect(() => {
    const channel = supabase
      .channel("catalog-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "products" }, () =>
        qc.invalidateQueries({ queryKey: ["catalog"] }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, () =>
        qc.invalidateQueries({ queryKey: KEYS.categories }),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "brands" }, () =>
        qc.invalidateQueries({ queryKey: KEYS.brands }),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [qc]);
}

/** Prime caches from server-rendered/loader contexts when desired. */
export async function prefetchCatalog(qc: QueryClient) {
  await Promise.all([
    qc.prefetchQuery({ queryKey: KEYS.products, queryFn: fetchProducts }),
    qc.prefetchQuery({ queryKey: KEYS.categories, queryFn: fetchCategories }),
    qc.prefetchQuery({ queryKey: KEYS.brands, queryFn: fetchBrands }),
  ]);
}

// Raw fetchers (for server routes like sitemap)
export const catalogFetchers = { fetchProducts, fetchCategories, fetchBrands };

// ---------- Helpers ----------
export function discountPct(p: Pick<Product, "price" | "regularPrice">) {
  if (!p.regularPrice || p.regularPrice <= p.price) return 0;
  return Math.round(((p.regularPrice - p.price) / p.regularPrice) * 100);
}

export function formatBDT(n: number) {
  return "৳" + Number(n || 0).toLocaleString("en-BD");
}
