import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Minus, Plus, Trash2, Tag } from "lucide-react";
import { useProducts, formatBDT } from "@/lib/products";
import { useCart } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { toast } from "sonner";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your Cart — NeoGadgetBD" },
      { name: "description", content: "Review the items in your cart and proceed to checkout." },
      { property: "og:title", content: "Your Cart — NeoGadgetBD" },
      { property: "og:url", content: "/cart" },
    ],
    links: [{ rel: "canonical", href: "/cart" }],
  }),
  component: Cart,
});

function Cart() {
  const cart = useCart();
  const { data: products = [] } = useProducts();
  const [coupon, setCoupon] = useState("");
  const [discount, setDiscount] = useState(0);

  const rows = cart.items.map((i) => ({ ...i, p: products.find((x) => x.slug === i.slug)! })).filter((r) => r.p);
  const subtotal = rows.reduce((s, r) => s + r.p.price * r.qty, 0);
  const total = Math.max(0, subtotal - discount);

  const apply = () => {
    if (coupon.trim().toUpperCase() === "NEO10") {
      const d = Math.round(subtotal * 0.1);
      setDiscount(d);
      toast.success(`Coupon applied — saved ${formatBDT(d)}`);
    } else {
      setDiscount(0);
      toast.error("Invalid coupon code");
    }
  };

  return (
    <>
      <PageHeader title="Your Cart" subtitle={`${cart.count} item${cart.count !== 1 ? "s" : ""} in cart`} crumbs={[{ label: "Cart" }]} />
      <section className="container-x py-8">
        {rows.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-16 text-center">
            <div className="text-6xl">🛒</div>
            <h2 className="mt-4 font-display text-2xl font-black">Your cart is empty</h2>
            <p className="mt-2 text-muted-foreground">Add some gadgets to get started.</p>
            <Link to="/shop" className="btn-primary mt-6 inline-flex">Browse Shop</Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-3">
              {rows.map((r) => (
                <div key={r.slug} className="grid grid-cols-[80px_minmax(0,1fr)_auto] gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[100px_minmax(0,1fr)_auto_auto]">
                  <img src={r.p.image} alt={r.p.name} width={100} height={100} className="aspect-square w-20 rounded-xl object-cover sm:w-[100px]" loading="lazy" />
                  <div className="min-w-0">
                    <Link to="/products/$slug" params={{ slug: r.slug }} className="line-clamp-2 font-semibold hover:text-primary">{r.p.name}</Link>
                    <div className="mt-1 text-xs text-muted-foreground">{r.p.brand}</div>
                    <div className="mt-2 font-bold text-primary sm:hidden">{formatBDT(r.p.price * r.qty)}</div>
                  </div>
                  <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-1 sm:flex-col sm:items-end">
                    <div className="flex items-center rounded-lg border border-border">
                      <button onClick={() => cart.update(r.slug, r.qty - 1)} className="grid h-9 w-9 place-items-center hover:bg-muted"><Minus className="h-3.5 w-3.5" /></button>
                      <div className="w-8 text-center text-sm font-bold">{r.qty}</div>
                      <button onClick={() => cart.update(r.slug, r.qty + 1)} className="grid h-9 w-9 place-items-center hover:bg-muted"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                    <button onClick={() => { cart.remove(r.slug); toast.success("Removed"); }} aria-label="Remove" className="grid h-9 w-9 place-items-center rounded-lg text-muted-foreground hover:bg-destructive hover:text-destructive-foreground"><Trash2 className="h-4 w-4" /></button>
                  </div>
                  <div className="hidden font-bold text-primary sm:block">{formatBDT(r.p.price * r.qty)}</div>
                </div>
              ))}
            </div>

            <aside className="h-fit space-y-4 rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-32">
              <h3 className="font-display text-xl font-black">Order Summary</h3>
              <div className="flex items-center gap-2">
                <Tag className="h-4 w-4 text-primary" />
                <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary" />
                <button onClick={apply} className="btn-dark !py-2 !px-4 text-xs">Apply</button>
              </div>
              <div className="space-y-2 border-t border-border pt-4 text-sm">
                <Row label="Subtotal" value={formatBDT(subtotal)} />
                {discount > 0 && <Row label="Discount" value={`- ${formatBDT(discount)}`} />}
                <Row label="Shipping" value="Calculated at checkout" muted />
                <div className="flex items-center justify-between border-t border-border pt-3 text-base">
                  <span className="font-bold">Total</span>
                  <span className="font-display text-xl font-black text-primary">{formatBDT(total)}</span>
                </div>
              </div>
              <Link to="/checkout" className="btn-primary w-full !py-3">Proceed to Checkout</Link>
              <Link to="/shop" className="block text-center text-sm text-muted-foreground hover:text-primary">← Continue Shopping</Link>
            </aside>
          </div>
        )}
      </section>
    </>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={muted ? "text-muted-foreground" : "font-semibold"}>{value}</span>
    </div>
  );
}
