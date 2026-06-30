import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { ChevronDown } from "lucide-react";

export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ — NeoGadgetBD" },
      { name: "description", content: "Answers to common questions about ordering, delivery, payments and returns at NeoGadgetBD." },
      { property: "og:title", content: "FAQ — NeoGadgetBD" },
      { property: "og:url", content: "/faq" },
    ],
    links: [{ rel: "canonical", href: "/faq" }],
  }),
  component: FAQ,
});

const FAQS = [
  ["How long does delivery take?", "Inside Dhaka: 24-48 hours. Outside Dhaka: 3-5 business days."],
  ["What is the delivery charge?", "Inside Dhaka: ৳70. Outside Dhaka: ৳130."],
  ["Which payment methods are accepted?", "We accept bKash, Nagad and Cash on Delivery."],
  ["Are products original?", "Yes — 100% original products sourced from authorised distributors. All eligible products come with warranty."],
  ["Can I return a product?", "Yes, we offer a 7-day return policy for unused products in original packaging. See our Return & Refund Policy for details."],
  ["How do I track my order?", "Use the Track Order page with your order ID and phone number."],
  ["Do you ship to the whole country?", "Yes, we deliver to all 64 districts of Bangladesh."],
  ["How do I contact support?", "Call or WhatsApp us at 01811497541, or email hello@neogadgetbd.com."],
];

function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <>
      <PageHeader title="Frequently Asked Questions" subtitle="Find quick answers to common questions" crumbs={[{ label: "FAQ" }]} />
      <section className="container-x py-10">
        <div className="mx-auto max-w-3xl space-y-3">
          {FAQS.map(([q, a], i) => (
            <div key={q} className="overflow-hidden rounded-2xl border border-border bg-card">
              <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-4 p-5 text-left">
                <span className="font-semibold">{q}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 transition-transform ${open === i ? "rotate-180 text-primary" : "text-muted-foreground"}`} />
              </button>
              {open === i && <div className="border-t border-border bg-muted/30 p-5 text-sm text-ink-soft animate-fade-in">{a}</div>}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
