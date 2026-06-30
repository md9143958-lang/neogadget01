import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Package, Truck, CheckCircle2, Clock, XCircle, ShieldCheck } from "lucide-react";
import { trackOrder } from "@/lib/orders.functions";
import { formatBDT } from "@/lib/products";
import { toast } from "sonner";

export const Route = createFileRoute("/track-order")({
  head: () => ({
    meta: [
      { title: "Track Order — NeoGadgetBD" },
      { name: "description", content: "Track your NeoGadgetBD order using your order ID and mobile number." },
    ],
    links: [{ rel: "canonical", href: "/track-order" }],
  }),
  component: Track,
});

type Result = {
  order_code: string;
  status: string;
  district: string;
  total: number;
  advance_paid: number;
  remaining_due: number;
  created_at: string;
  updated_at: string;
  admin_note: string | null;
} | null;

const STEPS = [
  { key: "pending_verification", t: "Pending Verification", Icon: ShieldCheck },
  { key: "confirmed", t: "Confirmed", Icon: CheckCircle2 },
  { key: "processing", t: "Processing", Icon: Clock },
  { key: "shipped", t: "Shipped", Icon: Truck },
  { key: "delivered", t: "Delivered", Icon: Package },
];

function Track() {
  const [orderCode, setOrderCode] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result>(null);
  const [notFound, setNotFound] = useState(false);
  const trackFn = useServerFn(trackOrder);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (orderCode.trim().length < 4) return toast.error("Enter your Order ID");
    if (!/^01[3-9]\d{8}$/.test(phone.trim())) return toast.error("Enter the mobile number used on the order");
    setBusy(true); setNotFound(false);
    try {
      const r = await trackFn({ data: { order_code: orderCode.trim(), phone: phone.trim() } });
      if (!r) { setResult(null); setNotFound(true); }
      else setResult(r as Result);
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  };

  const currentIdx = result ? STEPS.findIndex((s) => s.key === result.status) : -1;
  const isCancel = result && (result.status === "cancelled" || result.status === "rejected");

  return (
    <>
      <PageHeader title="Track Your Order" subtitle="Enter both your Order ID and the mobile number used on the order" crumbs={[{ label: "Track Order" }]} />
      <section className="container-x py-10">
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card p-6">
          <form onSubmit={submit} className="grid gap-3">
            <input value={orderCode} onChange={(e) => setOrderCode(e.target.value.toUpperCase())} placeholder="Order ID (e.g. NGB123456)" className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile number (01XXXXXXXXX)" className="rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
            <button disabled={busy} className="btn-primary !py-3">{busy ? "Searching…" : "Track Order"}</button>
            <p className="text-center text-xs text-muted-foreground">For your privacy, both fields are required.</p>
          </form>
        </div>

        {notFound && (
          <div className="mx-auto mt-6 max-w-xl rounded-2xl border border-rose-500/30 bg-rose-500/5 p-5 text-center text-sm">
            No order found matching that Order ID and phone number.
          </div>
        )}

        {result && (
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-border bg-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Order</div>
                <div className="font-display text-2xl font-black text-primary">{result.order_code}</div>
                <div className="mt-1 text-xs text-muted-foreground">{new Date(result.created_at).toLocaleString("en-BD", { timeZone: "Asia/Dhaka" })}</div>
              </div>
              <div className="text-right">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">Total</div>
                <div className="font-display text-xl font-black">{formatBDT(result.total)}</div>
              </div>
            </div>

            <div className="mt-2 text-sm text-muted-foreground">Delivering to {result.district}</div>

            {isCancel ? (
              <div className="mt-6 flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/5 p-4">
                <XCircle className="h-6 w-6 text-rose-600" />
                <div><div className="font-bold">Order {result.status === "rejected" ? "Rejected" : "Cancelled"}</div><div className="text-xs text-muted-foreground">Please contact support if this is unexpected.</div></div>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {STEPS.map((s, i) => {
                  const done = i < currentIdx;
                  const active = i === currentIdx;
                  const Icon = s.Icon;
                  return (
                    <div key={s.key} className="flex items-start gap-4">
                      <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${done ? "bg-emerald-600 text-white" : active ? "bg-primary text-primary-foreground animate-pulse-ring" : "bg-muted text-muted-foreground"}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className={`font-semibold ${active ? "text-primary" : ""}`}>{s.t}</div>
                        {active && s.key === "pending_verification" && <div className="text-xs text-muted-foreground">Our team is verifying your payment. You'll be notified once confirmed.</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-6 rounded-xl border border-border p-4 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Advance Paid</span><span className="font-semibold">{formatBDT(result.advance_paid)}</span></div>
              <div className="mt-1 flex justify-between"><span className="text-muted-foreground">Remaining (Cash on Delivery)</span><span className="font-semibold">{formatBDT(result.remaining_due)}</span></div>
              {result.admin_note && <div className="mt-3 rounded-lg bg-muted p-3 text-xs"><strong>Note from our team:</strong> {result.admin_note}</div>}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
