import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — NeoGadgetBD" },
      { name: "description", content: "How NeoGadgetBD collects, uses, and protects your personal information." },
      { property: "og:title", content: "Privacy Policy — NeoGadgetBD" },
      { property: "og:url", content: "/privacy" },
    ],
    links: [{ rel: "canonical", href: "/privacy" }],
  }),
  component: () => (
    <LegalPage title="Privacy Policy" crumb="Privacy Policy" sections={[
      { h: "Information We Collect", p: "We collect information you provide when you place an order, such as your name, phone number, delivery address and payment details. We also collect basic browsing data to improve our store." },
      { h: "How We Use Your Information", p: "Your information is used to process and deliver orders, contact you about your purchase, send order updates, and improve our services. We never sell your personal data." },
      { h: "Data Security", p: "We use industry-standard practices to protect your information. Payment details handled by bKash or Nagad are processed by them under their own security standards." },
      { h: "Cookies", p: "We use cookies to maintain your cart, remember your preferences, and analyse traffic so we can improve the experience." },
      { h: "Third-Party Services", p: "We share limited information with delivery partners and payment providers strictly to fulfil your order." },
      { h: "Your Rights", p: "You can request access, correction or deletion of your personal data at any time by contacting us at hello@neogadgetbd.com." },
      { h: "Contact", p: "Questions about this policy? Email hello@neogadgetbd.com or call 01811497541." },
    ]} />
  ),
});
