import { createFileRoute, Link } from "@tanstack/react-router";
import { useProducts, useCategories } from "@/lib/products";
import { PageHeader } from "@/components/PageHeader";
import { PackageOpen } from "lucide-react";

export const Route = createFileRoute("/categories")({
  head: () => ({
    meta: [
      { title: "All Categories — NeoGadgetBD" },
      { name: "description", content: "Browse all gadget categories: smartphones, audio, wearables, computers, gaming, accessories and more." },
      { property: "og:title", content: "All Categories — NeoGadgetBD" },
      { property: "og:url", content: "/categories" },
    ],
    links: [{ rel: "canonical", href: "/categories" }],
  }),
  component: Categories,
});

function Categories() {
  const { data: categories = [], isLoading } = useCategories();
  const { data: products = [] } = useProducts();
  return (
    <>
      <PageHeader title="All Categories" subtitle="Explore everything we sell" crumbs={[{ label: "Categories" }]} />
      <section className="container-x py-10">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-40 animate-pulse rounded-2xl bg-muted" />)}
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><PackageOpen className="h-7 w-7" /></div>
            <p className="mt-4 font-display text-xl font-black">No categories yet.</p>
            <p className="mt-1 text-sm text-muted-foreground">Categories will appear here once added.</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((c) => {
              const count = products.filter((p) => p.category === c.slug).length;
              return (
                <Link key={c.slug} to="/shop" className="group rounded-2xl border border-border bg-card p-6 text-center hover-lift">
                  <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-gradient-to-br from-primary/15 to-primary/5 text-4xl transition group-hover:from-primary group-hover:to-primary-glow group-hover:text-white">{c.emoji}</div>
                  <h3 className="mt-4 font-bold">{c.name}</h3>
                  <p className="text-xs text-muted-foreground">{count} product{count !== 1 ? "s" : ""}</p>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
