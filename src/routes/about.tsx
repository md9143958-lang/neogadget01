import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { ShieldCheck, Truck, Award, Heart, Users, Zap } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Us — NeoGadgetBD" },
      { name: "description", content: "NeoGadgetBD is Bangladesh's trusted online gadget store. Learn about our mission, story and values." },
      { property: "og:title", content: "About Us — NeoGadgetBD" },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

function About() {
  const stats = [["50K+", "Happy Customers"], ["10K+", "Orders Delivered"], ["500+", "Premium Products"], ["64", "Districts Covered"]];
  const values = [
    { Icon: ShieldCheck, t: "Authenticity", d: "Only genuine products from authorised distributors." },
    { Icon: Truck, t: "Speed", d: "Same-day dispatch from our Dhaka warehouse." },
    { Icon: Award, t: "Quality", d: "Every order is hand-checked before it ships." },
    { Icon: Heart, t: "Care", d: "Friendly support, real humans, real answers." },
    { Icon: Users, t: "Community", d: "Built for Bangladeshi tech lovers." },
    { Icon: Zap, t: "Innovation", d: "Always stocking the newest gadgets first." },
  ];
  return (
    <>
      <PageHeader title="About NeoGadgetBD" subtitle="Bangladesh's trusted online gadget store" crumbs={[{ label: "About Us" }]} />
      <section className="container-x py-12">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-black sm:text-4xl">Gadgets you can <span className="text-gradient">trust</span>.</h2>
          <p className="mt-4 text-ink-soft">
            NeoGadgetBD was founded with one simple goal — make it easier for Bangladeshis to buy original gadgets at honest prices, with fast delivery and real support. From flagship smartphones to everyday accessories, every product we sell goes through strict quality checks and ships with proper warranty backing.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map(([v, l]) => (
            <div key={l} className="rounded-2xl border border-border bg-card p-6 text-center">
              <div className="font-display text-3xl font-black text-primary sm:text-4xl">{v}</div>
              <div className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">{l}</div>
            </div>
          ))}
        </div>

        <div className="mt-14">
          <h3 className="text-center font-display text-2xl font-black">Our Values</h3>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {values.map(({ Icon, t, d }) => (
              <div key={t} className="rounded-2xl border border-border bg-card p-6 hover-lift">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="h-5 w-5" /></div>
                <h4 className="mt-4 font-bold">{t}</h4>
                <p className="mt-1 text-sm text-muted-foreground">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
