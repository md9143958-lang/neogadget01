import { Link } from "@tanstack/react-router";
import { Search, Heart, ShoppingCart, User, Menu, X, Moon, Sun, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart, useWishlist, useDarkMode } from "@/lib/store";
import { useCategories } from "@/lib/products";

export function Header() {
  const cart = useCart();
  const wish = useWishlist();
  const { dark, toggle } = useDarkMode();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { data: categories = [] } = useCategories();

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 8);
    h(); window.addEventListener("scroll", h);
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      {/* Top strip */}
      <div className="hidden bg-ink text-white md:block">
        <div className="container-x flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-2 opacity-90">
            <Phone className="h-3.5 w-3.5" /> Hotline:
            <a href="tel:01811497541" className="font-semibold hover:text-primary">01811497541</a>
            <span className="opacity-50">·</span>
            <span>Fast Delivery Across Bangladesh</span>
          </div>
          <div className="flex items-center gap-4 opacity-90">
            <Link to="/track-order" className="hover:text-primary">Track Order</Link>
            <Link to="/faq" className="hover:text-primary">Help</Link>
            <Link to="/about" className="hover:text-primary">About</Link>
          </div>
        </div>
      </div>

      <div className={`border-b border-border bg-background/85 backdrop-blur transition-shadow ${scrolled ? "shadow-card" : ""}`}>
        <div className="container-x flex h-16 items-center gap-4">
          <button onClick={() => setOpen((o) => !o)} className="lg:hidden grid h-10 w-10 place-items-center rounded-lg hover:bg-muted" aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2 shrink-0">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-primary to-primary-glow text-white font-black shadow-pop">N</div>
            <div className="leading-tight">
              <div className="font-display text-lg font-black tracking-tight">NeoGadget<span className="text-primary">BD</span></div>
              <div className="hidden text-[10px] uppercase tracking-widest text-muted-foreground sm:block">Trusted Gadget Store</div>
            </div>
          </Link>

          {/* Search */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="hidden flex-1 max-w-2xl lg:flex items-center rounded-full border border-border bg-muted/60 pl-4 pr-1 py-1 focus-within:ring-2 focus-within:ring-primary"
          >
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <input
              type="search"
              placeholder="Search for smartphones, earbuds, watches…"
              className="min-w-0 flex-1 bg-transparent px-3 py-1.5 text-sm outline-none placeholder:text-muted-foreground"
            />
            <button type="submit" className="btn-primary !py-1.5 !px-5 !text-sm">Search</button>
          </form>

          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <button onClick={toggle} aria-label="Toggle theme" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-muted">
              {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
            <Link to="/auth" className="hidden sm:grid h-10 w-10 place-items-center rounded-lg hover:bg-muted" aria-label="Admin">
              <User className="h-5 w-5" />
            </Link>
            <Link to="/wishlist" className="relative grid h-10 w-10 place-items-center rounded-lg hover:bg-muted" aria-label="Wishlist">
              <Heart className="h-5 w-5" />
              {wish.count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{wish.count}</span>}
            </Link>
            <Link to="/cart" className="relative grid h-10 w-10 place-items-center rounded-lg hover:bg-muted" aria-label="Cart">
              <ShoppingCart className="h-5 w-5" />
              {cart.count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">{cart.count}</span>}
            </Link>
          </div>
        </div>

        {/* Mobile search */}
        <div className="container-x pb-3 lg:hidden">
          <form onSubmit={(e) => e.preventDefault()} className="flex items-center rounded-full border border-border bg-muted/60 px-3 py-1 focus-within:ring-2 focus-within:ring-primary">
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <input type="search" placeholder="Search gadgets…" className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none" />
          </form>
        </div>

        {/* Category nav */}
        {categories.length > 0 && (
          <nav className="hidden border-t border-border bg-background lg:block">
            <div className="container-x flex h-11 items-center gap-6 overflow-x-auto text-sm">
              <Link to="/categories" className="flex items-center gap-2 font-semibold text-primary">
                <Menu className="h-4 w-4" /> All Categories
              </Link>
              {categories.slice(0, 7).map((c) => (
                <Link key={c.slug} to="/shop" className="whitespace-nowrap text-ink-soft hover:text-primary">
                  {c.name}
                </Link>
              ))}
              <Link to="/flash-sale" className="ml-auto inline-flex items-center gap-1.5 whitespace-nowrap font-bold text-primary">
                ⚡ Flash Sale
              </Link>
            </div>
          </nav>
        )}
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden border-b border-border bg-background animate-fade-in">
          <div className="container-x grid grid-cols-2 gap-2 py-4">
            <Link onClick={() => setOpen(false)} to="/" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted">Home</Link>
            <Link onClick={() => setOpen(false)} to="/shop" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted">Shop</Link>
            <Link onClick={() => setOpen(false)} to="/categories" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted">Categories</Link>
            <Link onClick={() => setOpen(false)} to="/flash-sale" className="rounded-lg px-3 py-2 text-sm font-semibold text-primary hover:bg-muted">⚡ Flash Sale</Link>
            <Link onClick={() => setOpen(false)} to="/track-order" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted">Track Order</Link>
            <Link onClick={() => setOpen(false)} to="/about" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted">About</Link>
            <Link onClick={() => setOpen(false)} to="/contact" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted">Contact</Link>
            <Link onClick={() => setOpen(false)} to="/faq" className="rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted">FAQ</Link>
          </div>
        </div>
      )}
    </header>
  );
}
