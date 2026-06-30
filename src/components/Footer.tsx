import { Link } from "@tanstack/react-router";
import { Phone, MessageCircle, Mail, MapPin, Facebook, Instagram, Youtube } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-20 bg-ink text-white/85">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary to-primary-glow font-black text-white">N</div>
            <div className="font-display text-xl font-black text-white">NeoGadget<span className="text-primary">BD</span></div>
          </Link>
          <p className="mt-3 max-w-md text-sm">
            Original Gadgets · Best Prices · Fast Delivery Across Bangladesh. Your trusted online gadget store with genuine products and real warranty.
          </p>
          <div className="mt-5 space-y-2 text-sm">
            <a href="tel:01811497541" className="flex items-center gap-2 hover:text-primary"><Phone className="h-4 w-4 text-primary" /> 01811497541</a>
            <a href="https://wa.me/8801811497541" className="flex items-center gap-2 hover:text-primary"><MessageCircle className="h-4 w-4 text-primary" /> WhatsApp: 01811497541</a>
            <a href="mailto:hello@neogadgetbd.com" className="flex items-center gap-2 hover:text-primary"><Mail className="h-4 w-4 text-primary" /> hello@neogadgetbd.com</a>
            <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Dhaka, Bangladesh</div>
          </div>
          <div className="mt-5 flex gap-2">
            {[Facebook, Instagram, Youtube].map((Icon, i) => (
              <a key={i} href="#" aria-label="social" className="grid h-9 w-9 place-items-center rounded-full border border-white/15 hover:bg-primary hover:border-primary"><Icon className="h-4 w-4" /></a>
            ))}
          </div>
        </div>

        <FooterCol title="Shop" links={[
          ["Shop All", "/shop"], ["Categories", "/categories"], ["Flash Sale", "/flash-sale"],
          ["New Arrivals", "/shop"], ["Top Deals", "/shop"],
        ]} />
        <FooterCol title="Help" links={[
          ["Track Order", "/track-order"], ["Contact Us", "/contact"], ["FAQ", "/faq"],
          ["Shipping Policy", "/shipping-policy"], ["Returns & Refunds", "/return-policy"],
        ]} />
        <FooterCol title="Company" links={[
          ["About Us", "/about"], ["Privacy Policy", "/privacy"],
          ["Terms & Conditions", "/terms"],
        ]} />
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-xs text-white/60 md:flex-row">
          <p>Copyright © 2026 NeoGadgetBD. All Rights Reserved.</p>
          <div className="flex items-center gap-3">
            <span>Payments:</span>
            <span className="rounded bg-white/10 px-2 py-1 font-semibold">bKash</span>
            <span className="rounded bg-white/10 px-2 py-1 font-semibold">Nagad</span>
            <span className="rounded bg-white/10 px-2 py-1 font-semibold">COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-white">{title}</h4>
      <ul className="space-y-2 text-sm">
        {links.map(([label, to]) => (
          <li key={to + label}><Link to={to} className="hover:text-primary">{label}</Link></li>
        ))}
      </ul>
    </div>
  );
}
