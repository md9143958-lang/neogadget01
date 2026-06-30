import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useProducts, useCategories, useBrands } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { PageHeader } from "@/components/PageHeader";
import { Search, SlidersHorizontal, PackageOpen } from "lucide-react";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop All Gadgets — NeoGadgetBD" },
      { name: "description", content: "Browse all original gadgets — smartphones, audio, wearables, computers, gaming and more." },
      { property: "og:title", content: "Shop All Gadgets — NeoGadgetBD" },
      { property: "og:url", content: "/shop" },
    ],
    links: [{ rel: "canonical", href: "/shop" }],
  }),
  component: Shop,
});

function Shop() {
  const { data: products = [], isLoading } = useProducts();
  const { data: categories = [] } = useCategories();
  const { data: brands = [] } = useBrands();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("");
  const [brand, setBrand] = useState<string>("");
  const [sort, setSort] = useState<"pop" | "low" | "high" | "rate">("pop");
  const [max, setMax] = useState(100000);

  const items = useMemo(() => {
    let list = products.filter((p) =>
      (!q || p.name.toLowerCase().includes(q.toLowerCase())) &&
      (!cat || p.category === cat) &&
      (!brand || p.brand === brand) &&
      p.price <= max,
    );
    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "rate") list = [...list].sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, q, cat, brand, sort, max]);

  return (
    <>
      <PageHeader title="Shop" subtitle={`${items.length} products available`} crumbs={[{ label: "Shop" }]} />
      <section className="container-x py-8">
        <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="space-y-5 rounded-2xl border border-border bg-card p-5 h-fit lg:sticky lg:top-32">
            <div className="flex items-center gap-2 font-bold"><SlidersHorizontal className="h-4 w-4 text-primary" /> Filters</div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Search</label>
              <div className="mt-2 flex items-center rounded-lg border border-border bg-background px-3">
                <Search className="h-4 w-4 text-muted-foreground" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="w-full bg-transparent px-2 py-2 text-sm outline-none" />
              </div>
            </div>
            <Filter label="Category" value={cat} onChange={setCat} options={categories.map((c) => ({ value: c.slug, label: c.name }))} />
            <Filter label="Brand" value={brand} onChange={setBrand} options={brands.map((b) => ({ value: b.name, label: b.name }))} />
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Max Price: ৳{max.toLocaleString()}</label>
              <input type="range" min={500} max={100000} step={500} value={max} onChange={(e) => setMax(Number(e.target.value))} className="mt-2 w-full accent-primary" />
            </div>
            <button onClick={() => { setQ(""); setCat(""); setBrand(""); setMax(100000); }} className="btn-ghost w-full !py-2 text-sm">Reset Filters</button>
          </aside>

          <div>
            <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <p className="min-w-0 truncate text-sm text-muted-foreground">{items.length} results</p>
              <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="shrink-0 rounded-lg border border-border bg-background px-3 py-2 text-sm">
                <option value="pop">Sort: Popularity</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rate">Top Rated</option>
              </select>
            </div>
            {isLoading ? (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-square animate-pulse rounded-2xl bg-muted" />)}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><PackageOpen className="h-7 w-7" /></div>
                <p className="mt-4 font-display text-xl font-black">No products available yet.</p>
                <p className="mt-1 text-sm text-muted-foreground">Check back soon — fresh stock arriving.</p>
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-2xl border border-border bg-card p-10 text-center">
                <p className="font-semibold">No products match your filters.</p>
                <p className="mt-1 text-sm text-muted-foreground">Try resetting filters.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
                {items.map((p) => <ProductCard key={p.slug} product={p} />)}
              </div>
            )}
            <div className="mt-8 text-center">
              <Link to="/categories" className="text-sm font-semibold text-primary hover:underline">Browse by category →</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Filter({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div>
      <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</label>
      <div className="mt-2 space-y-1">
        <button onClick={() => onChange("")} className={`block w-full rounded-lg px-3 py-1.5 text-left text-sm ${value === "" ? "bg-primary/10 font-semibold text-primary" : "hover:bg-muted"}`}>All</button>
        {options.map((o) => (
          <button key={o.value} onClick={() => onChange(o.value)} className={`block w-full rounded-lg px-3 py-1.5 text-left text-sm ${value === o.value ? "bg-primary/10 font-semibold text-primary" : "hover:bg-muted"}`}>{o.label}</button>
        ))}
      </div>
    </div>
  );
}
