import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/PageHeader";
import { Phone, MessageCircle, Mail, MapPin, Clock } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Us — NeoGadgetBD" },
      { name: "description", content: "Get in touch with NeoGadgetBD. Call 01811497541 or message us on WhatsApp." },
      { property: "og:title", content: "Contact Us — NeoGadgetBD" },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: Contact,
});

function Contact() {
  return (
    <>
      <PageHeader title="Contact Us" subtitle="We're here to help" crumbs={[{ label: "Contact" }]} />
      <section className="container-x py-10">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            {[
              { Icon: Phone, t: "Call us", d: "01811497541", h: "tel:01811497541" },
              { Icon: MessageCircle, t: "WhatsApp", d: "01811497541", h: "https://wa.me/8801811497541" },
              { Icon: Mail, t: "Email", d: "hello@neogadgetbd.com", h: "mailto:hello@neogadgetbd.com" },
              { Icon: MapPin, t: "Address", d: "Dhaka, Bangladesh" },
              { Icon: Clock, t: "Hours", d: "Sat-Thu, 10:00 AM - 9:00 PM" },
            ].map(({ Icon, t, d, h }) => (
              <a key={t} href={h ?? "#"} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5 hover-lift">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground"><Icon className="h-5 w-5" /></div>
                <div><div className="text-xs uppercase tracking-widest text-muted-foreground">{t}</div><div className="font-bold">{d}</div></div>
              </a>
            ))}
          </div>
          <form onSubmit={(e) => { e.preventDefault(); toast.success("Message sent! We'll get back to you soon."); (e.currentTarget as HTMLFormElement).reset(); }} className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-display text-xl font-black">Send us a message</h3>
            <div className="mt-4 grid gap-3">
              <input required placeholder="Your name" className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
              <input required type="email" placeholder="Email address" className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
              <input placeholder="Phone (optional)" className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
              <textarea required rows={5} placeholder="How can we help?" className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
              <button className="btn-primary !py-3">Send Message</button>
            </div>
          </form>
        </div>
      </section>
    </>
  );
}
