import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useProducts } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { PageHeader } from "@/components/PageHeader";
import { PackageOpen } from "lucide-react";

export const Route = createFileRoute("/flash-sale")({
  head: () => ({
    meta: [
      { title: "Flash Sale — NeoGadgetBD" },
      { name: "description", content: "Limited-time flash deals on gadgets. Save up to 50% on smartphones, earbuds, smartwatches and more. Hurry — ends soon." },
      { property: "og:title", content: "Flash Sale — NeoGadgetBD" },
      { property: "og:url", content: "/flash-sale" },
    ],
    links: [{ rel: "canonical", href: "/flash-sale" }],
  }),
  component: FlashSale,
});

function useCountdown(seconds: number) {
  const [t, setT] = useState(seconds);
  useEffect(() => { const i = setInterval(() => setT((x) => (x > 0 ? x - 1 : 0)), 1000); return () => clearInterval(i); }, []);
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return { h, m, s };
}

function FlashSale() {
  const { data: products = [], isLoading } = useProducts();
  const items = useMemo(() => products.filter((p) => p.tags?.includes("flash") || p.tags?.includes("deal")), [products]);
  const { h, m, s } = useCountdown(8 * 3600);
  return (
    <>
      <PageHeader title="⚡ Flash Sale" subtitle="Limited stock. Limited time. Don't miss out." crumbs={[{ label: "Flash Sale" }]} />
      <section className="container-x py-8">
        <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-2xl bg-ink p-6 text-white">
          <div className="min-w-0">
            <div className="text-xs font-bold uppercase tracking-widest text-primary">Ends in</div>
            <p className="mt-1 text-sm text-white/80">Hurry — these prices won't last long.</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {[["HRS", h], ["MIN", m], ["SEC", s]].map(([l, v], i, a) => (
              <span key={i} className="contents">
                <div className="grid w-14 place-items-center rounded-xl bg-primary p-2 sm:w-16">
                  <div className="font-display text-xl font-black sm:text-2xl">{String(v).padStart(2, "0")}</div>
                  <div className="text-[9px] font-bold tracking-widest text-white/85">{l}</div>
                </div>
                {i < a.length - 1 && <span className="font-black text-primary">:</span>}
              </span>
            ))}
          </div>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-square animate-pulse rounded-2xl bg-muted" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><PackageOpen className="h-7 w-7" /></div>
            <p className="mt-4 font-display text-xl font-black">No flash deals available yet.</p>
            <p className="mt-1 text-sm text-muted-foreground">Check back soon — new deals drop daily.</p>
            <Link to="/shop" className="btn-primary mt-6 inline-flex">Browse all products</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {items.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        )}
      </section>
    </>
  );
}
