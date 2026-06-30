import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/shipping-policy")({
  head: () => ({
    meta: [
      { title: "Shipping Policy — NeoGadgetBD" },
      { name: "description", content: "Delivery times and shipping charges for NeoGadgetBD orders across Bangladesh." },
      { property: "og:title", content: "Shipping Policy — NeoGadgetBD" },
      { property: "og:url", content: "/shipping-policy" },
    ],
    links: [{ rel: "canonical", href: "/shipping-policy" }],
  }),
  component: () => (
    <LegalPage title="Shipping Policy" crumb="Shipping" sections={[
      { h: "Delivery Coverage", p: "We deliver across all 64 districts of Bangladesh via our trusted courier partners." },
      { h: "Delivery Charges", p: "Inside Dhaka: ৳70. Outside Dhaka: ৳130. Charges are added at checkout based on your district." },
      { h: "Delivery Time", p: "Inside Dhaka: 24-48 hours. Outside Dhaka: 3-5 business days. Same-day delivery may be available for orders placed before 12:00 PM in select Dhaka areas." },
      { h: "Order Tracking", p: "Once dispatched you'll receive a tracking ID via SMS. You can also track from the Track Order page." },
      { h: "Failed Deliveries", p: "If our courier cannot reach you after multiple attempts, the order may be returned to our warehouse. Please ensure your phone is reachable." },
      { h: "Damaged Packages", p: "Inspect your package upon delivery. Report damages within 24 hours by calling 01811497541." },
    ]} />
  ),
});
