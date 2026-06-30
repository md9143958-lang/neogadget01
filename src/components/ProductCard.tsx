import { Link } from "@tanstack/react-router";
import { Heart, ShoppingCart, Star, Zap } from "lucide-react";
import { discountPct, formatBDT, type Product } from "@/lib/products";
import { useCart, useWishlist } from "@/lib/store";
import { toast } from "sonner";

export function ProductCard({ product }: { product: Product }) {
  const cart = useCart();
  const wish = useWishlist();
  const pct = discountPct(product);
  const wished = wish.has(product.slug);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card hover-lift">
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-square overflow-hidden bg-muted"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={800}
          height={800}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {pct > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground shadow-pop">
            -{pct}%
          </span>
        )}
        {!product.inStock && (
          <span className="absolute right-3 top-3 rounded-full bg-ink/90 px-2.5 py-1 text-xs font-semibold text-white">
            Out of stock
          </span>
        )}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); wish.toggle(product.slug); toast.success(wished ? "Removed from wishlist" : "Added to wishlist"); }}
          aria-label="Toggle wishlist"
          className="absolute bottom-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-background/90 backdrop-blur transition hover:bg-primary hover:text-primary-foreground"
        >
          <Heart className="h-4 w-4" fill={wished ? "currentColor" : "none"} />
        </button>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Star className="h-3.5 w-3.5 fill-primary text-primary" />
          <span className="font-semibold text-ink">{product.rating}</span>
          <span>({product.reviews})</span>
          <span className="ml-auto text-[11px] uppercase tracking-wide text-primary font-semibold">{product.brand}</span>
        </div>
        <Link to="/products/$slug" params={{ slug: product.slug }} className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-ink hover:text-primary">
          {product.name}
        </Link>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold text-primary">{formatBDT(product.price)}</span>
          {pct > 0 && <span className="text-xs text-muted-foreground line-through">{formatBDT(product.regularPrice)}</span>}
        </div>
        <div className="mt-auto flex gap-2 pt-2">
          <button
            type="button"
            disabled={!product.inStock}
            onClick={() => { cart.add(product.slug); toast.success("Added to cart"); }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-semibold transition hover:border-primary hover:text-primary disabled:opacity-50"
          >
            <ShoppingCart className="h-3.5 w-3.5" /> Add
          </button>
          <Link
            to="/checkout"
            onClick={() => product.inStock && cart.add(product.slug)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-ink px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary"
            aria-disabled={!product.inStock}
          >
            <Zap className="h-3.5 w-3.5" /> Buy Now
          </Link>
        </div>
      </div>
    </div>
  );
}
