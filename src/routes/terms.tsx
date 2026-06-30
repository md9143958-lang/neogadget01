import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms & Conditions — NeoGadgetBD" },
      { name: "description", content: "Terms governing the use of NeoGadgetBD and purchases made through our store." },
      { property: "og:title", content: "Terms & Conditions — NeoGadgetBD" },
      { property: "og:url", content: "/terms" },
    ],
    links: [{ rel: "canonical", href: "/terms" }],
  }),
  component: () => (
    <LegalPage title="Terms & Conditions" crumb="Terms" sections={[
      { h: "Acceptance of Terms", p: "By using NeoGadgetBD you agree to these Terms & Conditions. If you don't agree, please don't use our services." },
      { h: "Orders & Pricing", p: "All prices are in Bangladeshi Taka (৳) and inclusive of applicable charges unless stated. We reserve the right to refuse or cancel any order due to stock unavailability or pricing errors." },
      { h: "Product Information", p: "We make every effort to display products accurately. Colours and details may vary slightly from images depending on your device." },
      { h: "Payment", p: "Payments are accepted via Cash on Delivery, bKash and Nagad. Orders are confirmed once payment is verified or the COD order is acknowledged by phone." },
      { h: "Intellectual Property", p: "All content on this site — including logos, images and text — belongs to NeoGadgetBD and may not be used without permission." },
      { h: "Liability", p: "We are not liable for indirect or consequential damages arising from product use beyond the manufacturer's warranty terms." },
      { h: "Changes", p: "We may update these terms from time to time. Continued use of the site means you accept the changes." },
    ]} />
  ),
});
