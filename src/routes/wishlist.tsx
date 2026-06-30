import { createFileRoute, Link } from "@tanstack/react-router";
import { useProducts } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { PageHeader } from "@/components/PageHeader";
import { useWishlist } from "@/lib/store";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Wishlist — NeoGadgetBD" },
      { name: "description", content: "Your saved gadgets." },
      { property: "og:title", content: "Wishlist — NeoGadgetBD" },
      { property: "og:url", content: "/wishlist" },
    ],
    links: [{ rel: "canonical", href: "/wishlist" }],
  }),
  component: Wishlist,
});

function Wishlist() {
  const wish = useWishlist();
  const { data: products = [] } = useProducts();
  const items = products.filter((p) => wish.items.includes(p.slug));
  return (
    <>
      <PageHeader title="Your Wishlist" subtitle={`${items.length} saved item${items.length !== 1 ? "s" : ""}`} crumbs={[{ label: "Wishlist" }]} />
      <section className="container-x py-8">
        {items.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-16 text-center">
            <div className="text-6xl">💝</div>
            <h2 className="mt-4 font-display text-2xl font-black">Nothing saved yet</h2>
            <p className="mt-2 text-muted-foreground">Tap the heart on any product to save it here.</p>
            <Link to="/shop" className="btn-primary mt-6 inline-flex">Browse Shop</Link>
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
