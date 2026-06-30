import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Truck, ShieldCheck, RefreshCw, Headphones, Star, Mail, PackageOpen } from "lucide-react";
import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import hero3 from "@/assets/hero-3.jpg";
import { useProducts, useCategories, useBrands, type Product } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NeoGadgetBD — Trusted Online Gadget Store in Bangladesh" },
      { name: "description", content: "Shop original smartphones, earbuds, smartwatches, laptops and accessories. Flash deals daily. Cash on Delivery, bKash & Nagad supported." },
      { property: "og:title", content: "NeoGadgetBD — Trusted Online Gadget Store in Bangladesh" },
      { property: "og:description", content: "Original Gadgets · Best Prices · Fast Delivery Across Bangladesh." },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

const SLIDES = [
  { img: hero1, eyebrow: "New Season", title: "Premium Gadgets", accent: "Engineered for You", text: "Discover the latest smartwatches, earbuds and audio gear with up to 40% off.", cta: "Shop Now", to: "/shop" as const, dark: true, align: "left" as const },
  { img: hero2, eyebrow: "Smart Living", title: "Upgrade Your", accent: "Smart Home", text: "Voice assistants, smart bulbs and security — all in one place.", cta: "Explore", to: "/categories" as const, dark: false, align: "right" as const },
  { img: hero3, eyebrow: "Limited Time", title: "Gamer Gear", accent: "Up to 50% Off", text: "Mechanical keyboards, RGB mice and pro headsets at unbeatable prices.", cta: "Shop Flash Sale", to: "/flash-sale" as const, dark: true, align: "left" as const },
];

function Index() {
  const { data: products = [], isLoading } = useProducts();
  return (
    <>
      <HeroSlider />
      <FeatureStrip />
      {isLoading ? (
        <ProductsLoading />
      ) : products.length === 0 ? (
        <EmptyCatalog />
      ) : (
        <>
          <FlashSale products={products} />
          <FeaturedCategories />
          <ProductSection title="Best Selling Products" subtitle="Loved by thousands across Bangladesh" items={products.filter((p) => p.tags?.includes("best")).slice(0, 5)} />
          <Banner />
          <ProductSection title="New Arrivals" subtitle="Just landed at NeoGadgetBD" items={pickNew(products)} />
          <ProductSection title="Top Deals" subtitle="Save more on these picks" items={products.filter((p) => p.tags?.includes("deal")).slice(0, 5)} />
        </>
      )}
      <PopularBrands />
      <WhyUs />
      <Reviews />
      <Newsletter />
    </>
  );
}

function pickNew(products: Product[]) {
  const tagged = products.filter((p) => p.tags?.includes("new"));
  return (tagged.length > 0 ? tagged : products).slice(0, 5);
}

function ProductsLoading() {
  return (
    <section className="container-x mt-14">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="aspect-square animate-pulse rounded-2xl bg-muted" />
        ))}
      </div>
    </section>
  );
}

function EmptyCatalog() {
  return (
    <section className="container-x mt-14">
      <div className="rounded-3xl border border-dashed border-border bg-card p-12 text-center">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-primary">
          <PackageOpen className="h-8 w-8" />
        </div>
        <h2 className="mt-4 font-display text-2xl font-black">No products available yet.</h2>
        <p className="mt-2 text-sm text-muted-foreground">Our team is adding fresh stock. Please check back soon.</p>
        <Link to="/categories" className="btn-ghost mt-6 inline-flex">Browse categories</Link>
      </div>
    </section>
  );
}

function HeroSlider() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((p) => (p + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, []);
  const prev = () => setI((p) => (p - 1 + SLIDES.length) % SLIDES.length);
  const next = () => setI((p) => (p + 1) % SLIDES.length);
  const s = SLIDES[i];
  return (
    <section className="container-x pt-6">
      <div className="relative overflow-hidden rounded-3xl">
        <div className="relative aspect-[16/9] sm:aspect-[21/9] lg:aspect-[16/6]">
          {SLIDES.map((slide, idx) => (
            <img
              key={idx}
              src={slide.img}
              alt={slide.title}
              width={1600}
              height={800}
              loading={idx === 0 ? "eager" : "lazy"}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${idx === i ? "opacity-100" : "opacity-0"}`}
            />
          ))}
          <div className={`absolute inset-0 ${s.dark ? "bg-gradient-to-r from-black/70 via-black/30 to-transparent" : "bg-gradient-to-l from-white/70 via-white/20 to-transparent"}`} />
          <div className={`absolute inset-0 flex items-center ${s.align === "right" ? "justify-end" : ""}`}>
            <div className={`max-w-xl p-6 sm:p-10 lg:p-16 animate-fade-in ${s.dark ? "text-white" : "text-ink"}`} key={i}>
              <div className="mb-3 inline-block rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-foreground">{s.eyebrow}</div>
              <h2 className="font-display text-3xl font-black leading-tight sm:text-5xl lg:text-6xl">
                {s.title}<br /><span className="text-gradient">{s.accent}</span>
              </h2>
              <p className={`mt-3 max-w-md text-sm sm:text-base ${s.dark ? "text-white/85" : "text-ink-soft"}`}>{s.text}</p>
              <Link to={s.to} className="btn-primary mt-5 !px-6 !py-3 text-sm sm:text-base">{s.cta}</Link>
            </div>
          </div>
        </div>
        <button onClick={prev} aria-label="Previous" className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow hover:bg-primary hover:text-white">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button onClick={next} aria-label="Next" className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow hover:bg-primary hover:text-white">
          <ChevronRight className="h-5 w-5" />
        </button>
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
          {SLIDES.map((_, idx) => (
            <button key={idx} aria-label={`Slide ${idx + 1}`} onClick={() => setI(idx)} className={`h-1.5 rounded-full transition-all ${idx === i ? "w-8 bg-primary" : "w-1.5 bg-white/70"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeatureStrip() {
  const items = [
    { Icon: Truck, t: "Fast Delivery", s: "Inside Dhaka 24-48h" },
    { Icon: ShieldCheck, t: "100% Authentic", s: "Real warranty" },
    { Icon: RefreshCw, t: "Easy Returns", s: "7-day return policy" },
    { Icon: Headphones, t: "24/7 Support", s: "Call: 01811497541" },
  ];
  return (
    <section className="container-x mt-10">
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ Icon, t, s }) => (
          <div key={t} className="flex items-center gap-3 rounded-xl p-3 hover:bg-muted">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></div>
            <div className="min-w-0"><div className="font-semibold">{t}</div><div className="text-xs text-muted-foreground">{s}</div></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function useCountdown(seconds: number) {
  const [t, setT] = useState(seconds);
  useEffect(() => { const i = setInterval(() => setT((x) => (x > 0 ? x - 1 : 0)), 1000); return () => clearInterval(i); }, []);
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return { h, m, s };
}

function FlashSale({ products }: { products: Product[] }) {
  const { h, m, s } = useCountdown(8 * 3600 + 23 * 60 + 12);
  const items = useMemo(() => products.filter((p) => p.tags?.includes("flash")).slice(0, 5), [products]);
  if (items.length === 0) return null;
  return (
    <section className="container-x mt-14">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-ink to-[oklch(0.2_0.02_30)] p-6 text-white sm:p-8">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:flex sm:flex-wrap sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-primary">
              <span className="text-2xl">⚡</span>
              <span className="text-xs font-bold uppercase tracking-widest">Flash Sale</span>
            </div>
            <h3 className="mt-1 font-display text-2xl font-black sm:text-3xl">Ending Soon — Grab Before It's Gone</h3>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <TimeBox label="HRS" v={h} />
            <span className="font-black text-primary">:</span>
            <TimeBox label="MIN" v={m} />
            <span className="font-black text-primary">:</span>
            <TimeBox label="SEC" v={s} />
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {items.map((p) => (
            <div key={p.slug} className="rounded-2xl bg-white p-2 text-ink">
              <ProductCard product={p} />
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <Link to="/flash-sale" className="btn-primary">View All Flash Deals</Link>
        </div>
      </div>
    </section>
  );
}

function TimeBox({ v, label }: { v: number; label: string }) {
  return (
    <div className="grid w-14 place-items-center rounded-xl bg-primary p-2 sm:w-16">
      <div className="font-display text-xl font-black sm:text-2xl">{String(v).padStart(2, "0")}</div>
      <div className="text-[9px] font-bold tracking-widest text-white/85">{label}</div>
    </div>
  );
}

function FeaturedCategories() {
  const { data: categories = [] } = useCategories();
  if (categories.length === 0) return null;
  return (
    <section className="container-x mt-14">
      <SectionHeading title="Shop by Category" subtitle="Find what you need fast" />
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {categories.map((c) => (
          <Link key={c.slug} to="/shop" className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-4 text-center hover-lift">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 text-2xl transition group-hover:from-primary group-hover:to-primary-glow group-hover:text-white">{c.emoji}</div>
            <div className="text-xs font-semibold">{c.name}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function ProductSection({ title, subtitle, items }: { title: string; subtitle: string; items: Product[] }) {
  if (items.length === 0) return null;
  return (
    <section className="container-x mt-14">
      <SectionHeading title={title} subtitle={subtitle} action={<Link to="/shop" className="text-sm font-semibold text-primary hover:underline">View all →</Link>} />
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {items.map((p) => <ProductCard key={p.slug} product={p} />)}
      </div>
    </section>
  );
}

function SectionHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4">
      <div className="min-w-0">
        <h2 className="font-display text-2xl font-black sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

function Banner() {
  return (
    <section className="container-x mt-14">
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary to-primary-glow p-8 text-white">
          <div className="text-xs font-bold uppercase tracking-widest text-white/85">Free Shipping</div>
          <h3 className="mt-2 font-display text-3xl font-black">Orders over ৳5,000</h3>
          <p className="mt-2 max-w-xs text-sm text-white/90">Enjoy free delivery across Dhaka on qualifying orders this month.</p>
          <Link to="/shop" className="mt-5 inline-block rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold hover:bg-black">Shop Now</Link>
          <div className="pointer-events-none absolute -right-10 -bottom-10 h-48 w-48 rounded-full bg-white/10" />
        </div>
        <div className="relative overflow-hidden rounded-3xl bg-ink p-8 text-white">
          <div className="text-xs font-bold uppercase tracking-widest text-primary">Coupon</div>
          <h3 className="mt-2 font-display text-3xl font-black">Save 10% with <span className="text-primary">NEO10</span></h3>
          <p className="mt-2 max-w-xs text-sm text-white/80">Apply at checkout. Valid on all orders above ৳2,000.</p>
          <button onClick={() => { navigator.clipboard?.writeText("NEO10"); toast.success("Coupon copied: NEO10"); }} className="mt-5 inline-block rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold hover:brightness-110">Copy Coupon</button>
          <div className="pointer-events-none absolute -right-10 -bottom-10 h-48 w-48 rounded-full bg-primary/15" />
        </div>
      </div>
    </section>
  );
}

function PopularBrands() {
  const { data: brands = [] } = useBrands();
  if (brands.length === 0) return null;
  const names = brands.map((b) => b.name);
  return (
    <section className="container-x mt-14">
      <SectionHeading title="Popular Brands" subtitle="Shop your favourite brands" />
      <div className="mt-6 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="flex animate-marquee gap-10 whitespace-nowrap py-6 px-6 [animation-play-state:running] hover:[animation-play-state:paused]">
          {[...names, ...names].map((b, i) => (
            <div key={i} className="font-display text-2xl font-black tracking-tight text-ink-soft hover:text-primary">{b}</div>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhyUs() {
  const items = [
    { t: "100% Original Products", d: "Every gadget is sourced from authorised distributors." },
    { t: "Best Prices in Bangladesh", d: "Daily flash deals and coupons up to 50% off." },
    { t: "Fast Nationwide Delivery", d: "24-48h inside Dhaka, 3-5 days nationwide." },
    { t: "Cash on Delivery", d: "Check your order before paying. No risk." },
    { t: "Real Warranty Support", d: "Local warranty handled by our service team." },
    { t: "Friendly Customer Care", d: "Call or WhatsApp 01811497541 anytime." },
  ];
  return (
    <section className="container-x mt-14">
      <SectionHeading title="Why Choose NeoGadgetBD" subtitle="What makes us different" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((it, i) => (
          <div key={it.t} className="rounded-2xl border border-border bg-card p-6 hover-lift">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground font-black">{i + 1}</div>
            <h4 className="mt-4 text-lg font-bold">{it.t}</h4>
            <p className="mt-1 text-sm text-muted-foreground">{it.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Reviews() {
  const r = [
    { n: "Tasnim H.", c: "Dhaka", t: "Got my earbuds next-day. Genuine product, perfect packaging.", s: 5 },
    { n: "Rakib A.", c: "Chittagong", t: "Best price in BD for the smartwatch I wanted. Smooth checkout.", s: 5 },
    { n: "Sumaiya R.", c: "Sylhet", t: "Cash on delivery worked great. Customer support was super helpful.", s: 4 },
  ];
  return (
    <section className="container-x mt-14">
      <SectionHeading title="What Customers Say" subtitle="Reviews from real shoppers" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {r.map((x) => (
          <div key={x.n} className="rounded-2xl border border-border bg-card p-6">
            <div className="flex gap-0.5 text-primary">
              {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4" fill={i < x.s ? "currentColor" : "none"} />)}
            </div>
            <p className="mt-3 text-sm text-ink-soft">"{x.t}"</p>
            <div className="mt-4 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-primary to-primary-glow font-bold text-white">{x.n.charAt(0)}</div>
              <div><div className="text-sm font-semibold">{x.n}</div><div className="text-xs text-muted-foreground">{x.c}</div></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Newsletter() {
  return (
    <section className="container-x mt-14">
      <div className="relative overflow-hidden rounded-3xl bg-ink p-8 text-white sm:p-12">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="relative grid items-center gap-6 lg:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-primary"><Mail className="h-3.5 w-3.5" /> Newsletter</div>
            <h3 className="mt-3 font-display text-3xl font-black sm:text-4xl">Stay in the loop</h3>
            <p className="mt-2 max-w-md text-sm text-white/80">Get early access to flash sales, new arrivals and exclusive coupons.</p>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); toast.success("Subscribed! Check your inbox."); (e.currentTarget as HTMLFormElement).reset(); }} className="flex flex-col gap-2 sm:flex-row">
            <input required type="email" placeholder="Your email address" className="flex-1 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/50 outline-none focus:border-primary" />
            <button className="btn-primary !py-3 !px-6">Subscribe</button>
          </form>
        </div>
      </div>
    </section>
  );
}
