import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Heart, ShoppingCart, Zap, Star, Truck, ShieldCheck, RefreshCw, Minus, Plus, Check, PackageOpen } from "lucide-react";
import { useProduct, useProducts, discountPct, formatBDT } from "@/lib/products";
import { useCart, useWishlist, useRecent } from "@/lib/store";
import { ProductCard } from "@/components/ProductCard";
import { PageHeader } from "@/components/PageHeader";
import { toast } from "sonner";

export const Route = createFileRoute("/products/$slug")({
  head: () => ({
    meta: [
      { title: "Product — NeoGadgetBD" },
      { name: "description", content: "Original product with warranty. Buy from NeoGadgetBD." },
    ],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { product: p, isLoading } = useProduct(slug);
  const { data: all = [] } = useProducts();
  const cart = useCart();
  const wish = useWishlist();
  const recent = useRecent();
  const [qty, setQty] = useState(1);

  useEffect(() => { if (p) recent.push(p.slug); /* eslint-disable-next-line */ }, [p?.slug]);
  useEffect(() => { if (p) document.title = `${p.name} — NeoGadgetBD`; }, [p]);

  const related = useMemo(() => p ? all.filter((x) => x.category === p.category && x.slug !== p.slug).slice(0, 5) : [], [all, p]);
  const recentList = useMemo(() => p ? all.filter((x) => recent.items.includes(x.slug) && x.slug !== p.slug).slice(0, 5) : [], [all, p, recent.items]);

  if (isLoading) {
    return (
      <section className="container-x py-16 text-center">
        <div className="mx-auto h-10 w-10 animate-pulse rounded-full bg-muted" />
        <p className="mt-4 text-sm text-muted-foreground">Loading product…</p>
      </section>
    );
  }

  if (!p) {
    return (
      <section className="container-x py-20 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><PackageOpen className="h-7 w-7" /></div>
        <h1 className="mt-4 font-display text-3xl font-black">Product not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">It may have been removed or is no longer available.</p>
        <Link to="/shop" className="btn-primary mt-6 inline-flex">Back to Shop</Link>
      </section>
    );
  }

  const pct = discountPct(p);

  return (
    <>
      <PageHeader title={p.name} crumbs={[{ label: "Shop", to: "/shop" }, { label: p.name }]} />
      <section className="container-x py-10">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="overflow-hidden rounded-3xl border border-border bg-muted">
            <img src={p.image} alt={p.name} width={800} height={800} className="aspect-square w-full object-cover" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-primary">{p.brand}</div>
            <h1 className="mt-2 font-display text-3xl font-black sm:text-4xl">{p.name}</h1>
            <div className="mt-3 flex items-center gap-3 text-sm">
              <div className="flex items-center gap-1 text-primary">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4" fill={i < Math.floor(p.rating) ? "currentColor" : "none"} />)}
              </div>
              <span className="font-semibold">{p.rating}</span>
              <span className="text-muted-foreground">({p.reviews} reviews)</span>
              <span className="text-muted-foreground">·</span>
              <span className={`inline-flex items-center gap-1 font-semibold ${p.inStock ? "text-[oklch(0.55_0.16_152)]" : "text-destructive"}`}>
                <Check className="h-4 w-4" /> {p.inStock ? "In Stock" : "Out of Stock"}
              </span>
            </div>
            <div className="mt-5 flex items-end gap-3">
              <div className="font-display text-4xl font-black text-primary">{formatBDT(p.price)}</div>
              {pct > 0 && (
                <>
                  <div className="text-lg text-muted-foreground line-through">{formatBDT(p.regularPrice)}</div>
                  <div className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">Save {pct}%</div>
                </>
              )}
            </div>
            <p className="mt-5 text-sm text-ink-soft">
              {p.description || `Genuine ${p.brand} product with official warranty. Fast nationwide delivery. Buy from NeoGadgetBD — Bangladesh's trusted gadget store.`}
            </p>

            <div className="mt-6 flex items-center gap-4">
              <div className="flex items-center rounded-xl border border-border">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center hover:bg-muted"><Minus className="h-4 w-4" /></button>
                <div className="w-12 text-center font-bold">{qty}</div>
                <button onClick={() => setQty((q) => q + 1)} className="grid h-11 w-11 place-items-center hover:bg-muted"><Plus className="h-4 w-4" /></button>
              </div>
              <button onClick={() => wish.toggle(p.slug)} aria-label="Wishlist" className="grid h-11 w-11 place-items-center rounded-xl border border-border hover:border-primary hover:text-primary">
                <Heart className="h-5 w-5" fill={wish.has(p.slug) ? "currentColor" : "none"} />
              </button>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <button disabled={!p.inStock} onClick={() => { cart.add(p.slug, qty); toast.success("Added to cart"); }} className="btn-ghost !py-3 disabled:opacity-50">
                <ShoppingCart className="h-4 w-4" /> Add to Cart
              </button>
              <Link to="/checkout" onClick={() => p.inStock && cart.add(p.slug, qty)} className="btn-primary !py-3">
                <Zap className="h-4 w-4" /> Buy Now
              </Link>
            </div>

            <div className="mt-6 grid gap-3 rounded-2xl border border-border bg-card p-4 text-sm sm:grid-cols-3">
              <div className="flex items-center gap-2"><Truck className="h-4 w-4 text-primary" /> Fast Delivery</div>
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Genuine Product</div>
              <div className="flex items-center gap-2"><RefreshCw className="h-4 w-4 text-primary" /> 7-day Return</div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl font-black">Related Products</h2>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {related.map((x) => <ProductCard key={x.slug} product={x} />)}
            </div>
          </div>
        )}
        {recentList.length > 0 && (
          <div className="mt-14">
            <h2 className="font-display text-2xl font-black">Recently Viewed</h2>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {recentList.map((x) => <ProductCard key={x.slug} product={x} />)}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
