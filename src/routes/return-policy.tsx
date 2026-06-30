import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/return-policy")({
  head: () => ({
    meta: [
      { title: "Return & Refund Policy — NeoGadgetBD" },
      { name: "description", content: "Our 7-day return and refund policy for purchases made at NeoGadgetBD." },
      { property: "og:title", content: "Return & Refund Policy — NeoGadgetBD" },
      { property: "og:url", content: "/return-policy" },
    ],
    links: [{ rel: "canonical", href: "/return-policy" }],
  }),
  component: () => (
    <LegalPage title="Return & Refund Policy" crumb="Returns & Refunds" sections={[
      { h: "Return Window", p: "You may request a return within 7 days of receiving your order if the product is defective, damaged or significantly different from what was described." },
      { h: "Condition", p: "Returned items must be unused, in original packaging, with all accessories and invoices intact." },
      { h: "Non-returnable Items", p: "Used items, opened consumables, software and items damaged due to misuse are non-returnable." },
      { h: "Refunds", p: "Approved refunds are processed within 5-7 business days via bKash, Nagad or bank transfer. Original delivery charges are non-refundable." },
      { h: "How to Request a Return", p: "Call or WhatsApp 01811497541 with your order ID and reason. Our team will guide you through pickup or drop-off." },
      { h: "Warranty Claims", p: "For warranty-covered defects after the return window, contact us and we will coordinate service with the brand." },
    ]} />
  ),
});
