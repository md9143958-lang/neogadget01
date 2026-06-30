import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { useProducts, formatBDT } from "@/lib/products";
import { useCart } from "@/lib/store";
import { PageHeader } from "@/components/PageHeader";
import { toast } from "sonner";
import { CheckCircle2, Truck, Upload, ShieldCheck, Smartphone } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { createOrder } from "@/lib/orders.functions";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Secure Prepaid Checkout — NeoGadgetBD" },
      { name: "description", content: "Complete prepaid payment via bKash or Nagad before placing your order." },
    ],
    links: [{ rel: "canonical", href: "/checkout" }],
  }),
  component: Checkout,
});

const DISTRICTS = ["Dhaka", "Chittagong", "Sylhet", "Khulna", "Rajshahi", "Barisal", "Rangpur", "Mymensingh", "Comilla", "Narayanganj", "Gazipur"];
const MERCHANT_NUMBER = "01811497541";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^01[3-9]\d{8}$/, "Enter a valid Bangladeshi phone (e.g. 017XXXXXXXX)"),
  address: z.string().trim().min(8).max(300),
  district: z.string().min(1),
  notes: z.string().max(300).optional(),
});

function Checkout() {
  const cart = useCart();
  const nav = useNavigate();
  const createOrderFn = useServerFn(createOrder);
  const { data: products = [] } = useProducts();

  const [form, setForm] = useState({ name: "", phone: "", address: "", district: "Dhaka", notes: "" });
  const [payment, setPayment] = useState<"bkash" | "nagad">("bkash");
  const [txnId, setTxnId] = useState("");
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState<string | null>(null);

  const rows = cart.items.map((i) => ({ ...i, p: products.find((x) => x.slug === i.slug)! })).filter((r) => r.p);
  const subtotal = rows.reduce((s, r) => s + r.p.price * r.qty, 0);
  const shipping = rows.length === 0 ? 0 : (form.district === "Dhaka" ? 70 : 130);
  const advance = shipping; // only delivery charge is paid online
  const remaining = subtotal; // product amount collected on delivery
  const total = subtotal + shipping;

  const allValid =
    rows.length > 0 &&
    schema.safeParse(form).success &&
    txnId.trim().length >= 4 &&
    !!screenshot &&
    !submitting;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allValid || !screenshot) return;
    setSubmitting(true);
    try {
      // upload screenshot
      const rawExt = (screenshot.name.split(".").pop() || "jpg").toLowerCase();
      const ext = ["jpg", "jpeg", "png", "webp"].includes(rawExt) ? rawExt : "jpg";
      const path = `orders/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: upErr } = await supabase.storage.from("payment-screenshots").upload(path, screenshot, { contentType: screenshot.type });
      if (upErr) throw upErr;

      const res = await createOrderFn({ data: {
        customer_name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        district: form.district,
        notes: form.notes?.trim() || null,
        items: rows.map((r) => ({ slug: r.slug, qty: r.qty })),
        payment_method: payment,
        transaction_id: txnId.trim(),
        payment_screenshot_url: path,
      }});
      cart.clear();
      setPlaced(res.order_code);
    } catch (err) {
      toast.error((err as Error).message || "Failed to place order");
    } finally { setSubmitting(false); }
  };

  if (placed) {
    return (
      <>
        <PageHeader title="Order Received" crumbs={[{ label: "Checkout" }]} />
        <section className="container-x py-12">
          <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-10 text-center shadow-card">
            <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-amber-500/15"><CheckCircle2 className="h-12 w-12 text-amber-600" /></div>
            <h2 className="mt-4 font-display text-3xl font-black">Thank you for your order! 🎉</h2>
            <p className="mt-3 text-muted-foreground">Your advance delivery-charge payment has been received and is currently under verification. Your order will remain in <strong className="text-amber-600">Pending Verification</strong> until our team confirms your payment. The remaining product amount will be collected at the time of delivery.</p>
            <div className="mt-6 rounded-2xl bg-muted p-5">
              <div className="text-xs uppercase tracking-widest text-muted-foreground">Order ID</div>
              <div className="mt-1 font-display text-3xl font-black text-primary">{placed}</div>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Save this ID. We'll contact you at <span className="font-semibold text-ink">{form.phone}</span>.</p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <button onClick={() => nav({ to: "/track-order" })} className="btn-primary">Track Order</button>
              <Link to="/shop" className="btn-ghost">Continue Shopping</Link>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Secure Checkout" subtitle="Pay only the delivery charge in advance — rest on delivery" crumbs={[{ label: "Cart", to: "/cart" }, { label: "Checkout" }]} />
      <section className="container-x py-8">
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
          <ShieldCheck className="h-5 w-5 shrink-0 text-amber-600" />
          <div>Pay only the <strong>delivery charge ({formatBDT(advance)})</strong> in advance to <strong>{MERCHANT_NUMBER}</strong> via bKash or Nagad. The remaining <strong>{formatBDT(remaining)}</strong> is paid on delivery (Cash on Delivery).</div>
        </div>

        <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-xl font-black">1. Customer Information</h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Full Name *"><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" placeholder="Your name" /></Field>
                <Field label="Phone Number *"><input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" placeholder="01XXXXXXXXX" /></Field>
                <div className="sm:col-span-2"><Field label="Full Address *"><textarea required rows={3} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="input" placeholder="House, road, area" /></Field></div>
                <Field label="District *">
                  <select value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} className="input">{DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}</select>
                </Field>
                <Field label="Order Notes (optional)"><input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input" placeholder="Anything we should know?" /></Field>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-xl font-black">2. Choose Payment Method</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {([
                  { v: "bkash", t: "bKash", c: "bg-pink-600" },
                  { v: "nagad", t: "Nagad", c: "bg-orange-600" },
                ] as const).map((opt) => (
                  <label key={opt.v} className={`cursor-pointer rounded-xl border-2 p-4 transition ${payment === opt.v ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}>
                    <input type="radio" name="pay" value={opt.v} checked={payment === opt.v} onChange={() => setPayment(opt.v)} className="sr-only" />
                    <div className={`mb-2 inline-block rounded-md px-2 py-0.5 text-xs font-black text-white ${opt.c}`}>{opt.t}</div>
                    <div className="font-bold">Send Money to</div>
                    <div className="font-mono text-lg font-black text-primary">{MERCHANT_NUMBER}</div>
                    <div className="text-xs text-muted-foreground">Use "Send Money" (Personal)</div>
                  </label>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-muted p-4 text-sm">
                <div className="flex items-center gap-2 font-bold"><Smartphone className="h-4 w-4 text-primary" />How to pay the advance delivery charge</div>
                <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
                  <li>Open your {payment === "bkash" ? "bKash" : "Nagad"} app and choose "Send Money"</li>
                  <li>Send only <strong className="text-ink">{formatBDT(advance)}</strong> (delivery charge) to <strong className="text-ink">{MERCHANT_NUMBER}</strong></li>
                  <li>Copy the Transaction ID (TrxID) and take a screenshot</li>
                  <li>Paste the TrxID and upload the screenshot below</li>
                  <li>Pay the remaining <strong className="text-ink">{formatBDT(remaining)}</strong> in cash when your order arrives</li>
                </ol>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-6">
              <h3 className="font-display text-xl font-black">3. Payment Verification</h3>
              <div className="mt-4 grid gap-4">
                <Field label="Transaction ID (TrxID) *">
                  <input required value={txnId} onChange={(e) => setTxnId(e.target.value.toUpperCase())} className="input font-mono" placeholder="e.g. 8FH7K2L9M3" />
                </Field>
                <Field label="Payment Screenshot *">
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/40 p-6 text-sm hover:border-primary">
                    <Upload className="h-5 w-5 text-primary" />
                    {screenshot ? <span className="font-semibold">{screenshot.name}</span> : <span className="text-muted-foreground">Click to upload payment screenshot (required)</span>}
                    <input required type="file" accept="image/*" className="hidden" onChange={(e) => setScreenshot(e.target.files?.[0] || null)} />
                  </label>
                </Field>
              </div>
            </div>
          </div>

          <aside className="h-fit space-y-4 rounded-2xl border border-border bg-card p-6 lg:sticky lg:top-32">
            <h3 className="font-display text-xl font-black">Order Summary</h3>
            <div className="space-y-3 border-b border-border pb-4">
              {rows.length === 0 && <p className="text-sm text-muted-foreground">Your cart is empty.</p>}
              {rows.map((r) => (
                <div key={r.slug} className="flex items-center gap-3">
                  <img src={r.p.image} alt="" width={48} height={48} className="h-12 w-12 rounded-lg object-cover" loading="lazy" />
                  <div className="min-w-0 flex-1"><div className="line-clamp-1 text-sm font-semibold">{r.p.name}</div><div className="text-xs text-muted-foreground">Qty {r.qty}</div></div>
                  <div className="text-sm font-bold">{formatBDT(r.p.price * r.qty)}</div>
                </div>
              ))}
            </div>
            <div className="space-y-2 text-sm">
              <Row label="Product Total" value={formatBDT(subtotal)} />
              <Row label={`Advance Delivery Charge (${form.district === "Dhaka" ? "Inside Dhaka" : "Outside Dhaka"})`} value={formatBDT(advance)} />
              <Row label="Remaining (Pay on Delivery)" value={formatBDT(remaining)} />
              <div className="flex items-center justify-between border-t border-border pt-3 text-base">
                <span className="font-bold">Total Order Value</span>
                <span className="font-display text-xl font-black">{formatBDT(total)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between rounded-xl bg-primary/10 px-3 py-2 text-sm">
                <span className="font-bold text-primary">Pay Now (Advance)</span>
                <span className="font-display text-2xl font-black text-primary">{formatBDT(advance)}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
              <Truck className="h-4 w-4 text-primary" />Advance: Inside Dhaka ৳70 · Outside Dhaka ৳130 — rest on delivery
            </div>
            <button type="submit" disabled={!allValid} className="btn-primary w-full !py-3 disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? "Placing order…" : `Pay Advance ${formatBDT(advance)} & Place Order`}
            </button>
            {!allValid && !submitting && (
              <p className="text-center text-xs text-muted-foreground">Complete all fields including transaction ID & payment screenshot to enable Place Order.</p>
            )}
          </aside>
        </form>
      </section>
      <style>{`.input{width:100%;border:1px solid var(--color-border);background:var(--color-background);border-radius:0.625rem;padding:0.625rem 0.75rem;font-size:0.875rem;outline:none}.input:focus{border-color:var(--color-primary);box-shadow:0 0 0 3px oklch(0.68 0.21 37 / 0.15)}`}</style>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (<label className="block"><span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</span>{children}</label>);
}
function Row({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between"><span className="text-muted-foreground">{label}</span><span className="font-semibold">{value}</span></div>;
}
