import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CheckCircle2, XCircle, Clock, Package, Truck, Eye, RefreshCw } from "lucide-react";
import { formatBDT } from "@/lib/products";

export const Route = createFileRoute("/_authenticated/admin/orders")({ component: OrdersPage });

type Order = {
  id: string; order_code: string; customer_name: string; phone: string; address: string; district: string;
  items: { slug: string; name: string; price: number; qty: number }[];
  subtotal: number; delivery_charge: number; total: number; advance_paid: number; remaining_due: number;
  payment_method: string; transaction_id: string; payment_screenshot_url: string;
  status: "pending_verification"|"confirmed"|"processing"|"shipped"|"delivered"|"cancelled"|"rejected";
  admin_note: string | null; notes: string | null; created_at: string;
};

const STATUSES = ["pending_verification","confirmed","processing","shipped","delivered","cancelled","rejected"] as const;
const LBL: Record<string,string> = { pending_verification:"Pending Verification", confirmed:"Confirmed", processing:"Processing", shipped:"Shipped", delivered:"Delivered", cancelled:"Cancelled", rejected:"Rejected" };
const COLOR: Record<string,string> = {
  pending_verification:"bg-amber-500/15 text-amber-700", confirmed:"bg-sky-500/15 text-sky-700",
  processing:"bg-indigo-500/15 text-indigo-700", shipped:"bg-violet-500/15 text-violet-700",
  delivered:"bg-emerald-500/15 text-emerald-700", cancelled:"bg-zinc-500/15 text-zinc-700", rejected:"bg-rose-500/15 text-rose-700",
};

function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");
  const [urls, setUrls] = useState<Record<string,string>>({});
  const [viewing, setViewing] = useState<Order | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = async () => {
    const { data, error } = await supabase.from("orders").select("*").order("created_at",{ ascending:false });
    if (error) return toast.error(error.message);
    const list = (data ?? []) as unknown as Order[];
    setOrders(list);
    const u: Record<string,string> = {};
    await Promise.all(list.map(async (o) => {
      const { data: s } = await supabase.storage.from("payment-screenshots").createSignedUrl(o.payment_screenshot_url, 3600);
      if (s?.signedUrl) u[o.id] = s.signedUrl;
    }));
    setUrls(u);
  };
  useEffect(() => { load(); }, []);

  const update = async (o: Order, status: Order["status"], note?: string) => {
    setBusy(o.id);
    const { error } = await supabase.from("orders").update({ status, admin_note: note ?? o.admin_note }).eq("id", o.id);
    setBusy(null);
    if (error) return toast.error(error.message);
    toast.success(`${o.order_code} → ${LBL[status]}`); load();
  };

  const filtered = orders.filter((o) => (filter === "all" || o.status === filter) &&
    (q === "" || o.order_code.toLowerCase().includes(q.toLowerCase()) || o.phone.includes(q) || o.customer_name.toLowerCase().includes(q.toLowerCase())));
  const stats = STATUSES.reduce<Record<string,number>>((a,s) => ({ ...a, [s]: orders.filter((o) => o.status === s).length }), {});

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-black">Orders ({orders.length})</h1>
        <div className="flex gap-2">
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search code / phone / name" className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm" />
          <button onClick={load} className="btn-ghost"><RefreshCw className="h-4 w-4" />Refresh</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={()=>setFilter("all")} className={`rounded-full px-3 py-1 text-xs font-bold ${filter==="all"?"bg-primary text-primary-foreground":"bg-muted"}`}>All ({orders.length})</button>
        {STATUSES.map((s) => <button key={s} onClick={()=>setFilter(s)} className={`rounded-full px-3 py-1 text-xs font-bold ${filter===s?"bg-primary text-primary-foreground":"bg-muted"}`}>{LBL[s]} ({stats[s]||0})</button>)}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase tracking-wider text-muted-foreground">
            <tr><th className="px-3 py-2 text-left">Order</th><th className="px-3 py-2 text-left">Customer</th><th className="px-3 py-2 text-left">Payment</th><th className="px-3 py-2 text-right">Total</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th></tr>
          </thead>
          <tbody>
            {filtered.length===0 && <tr><td colSpan={6} className="py-10 text-center text-muted-foreground">No orders</td></tr>}
            {filtered.map((o) => (
              <tr key={o.id} className="border-t border-border hover:bg-muted/40">
                <td className="px-3 py-2"><div className="font-display font-black text-primary">{o.order_code}</div><div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("en-BD",{timeZone:"Asia/Dhaka"})}</div></td>
                <td className="px-3 py-2"><div className="font-semibold">{o.customer_name}</div><div className="text-xs text-muted-foreground">{o.phone} · {o.district}</div></td>
                <td className="px-3 py-2"><div className="font-semibold uppercase">{o.payment_method}</div><div className="text-xs text-muted-foreground">TXN: {o.transaction_id}</div></td>
                <td className="px-3 py-2 text-right font-bold">{formatBDT(o.total)}</td>
                <td className="px-3 py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${COLOR[o.status]}`}>{LBL[o.status]}</span></td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-1">
                    <button onClick={()=>setViewing(o)} className="rounded-md bg-muted px-2 py-1 text-xs font-semibold"><Eye className="inline h-3 w-3" /> View</button>
                    {o.status==="pending_verification" && <>
                      <button disabled={busy===o.id} onClick={()=>update(o,"confirmed")} className="rounded-md bg-emerald-600 px-2 py-1 text-xs font-semibold text-white"><CheckCircle2 className="inline h-3 w-3" /> Confirm</button>
                      <button disabled={busy===o.id} onClick={()=>{const n=prompt("Reason?")||"";update(o,"rejected",n);}} className="rounded-md bg-rose-600 px-2 py-1 text-xs font-semibold text-white"><XCircle className="inline h-3 w-3" /> Reject</button>
                    </>}
                    {o.status==="confirmed" && <button onClick={()=>update(o,"processing")} className="rounded-md bg-indigo-600 px-2 py-1 text-xs font-semibold text-white"><Clock className="inline h-3 w-3" /> Process</button>}
                    {o.status==="processing" && <button onClick={()=>update(o,"shipped")} className="rounded-md bg-violet-600 px-2 py-1 text-xs font-semibold text-white"><Truck className="inline h-3 w-3" /> Ship</button>}
                    {o.status==="shipped" && <button onClick={()=>update(o,"delivered")} className="rounded-md bg-emerald-600 px-2 py-1 text-xs font-semibold text-white"><Package className="inline h-3 w-3" /> Delivered</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {viewing && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={()=>setViewing(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-background p-6" onClick={(e)=>e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div><div className="font-display text-2xl font-black text-primary">{viewing.order_code}</div><div className="text-xs text-muted-foreground">{new Date(viewing.created_at).toLocaleString("en-BD",{timeZone:"Asia/Dhaka"})}</div></div>
              <button onClick={()=>setViewing(null)} className="rounded-lg p-2 hover:bg-muted"><XCircle className="h-5 w-5" /></button>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-border p-4"><h4 className="font-bold">Customer</h4><p className="mt-1 text-sm">{viewing.customer_name}<br/>{viewing.phone}<br/>{viewing.address}<br/><strong>{viewing.district}</strong></p>{viewing.notes && <p className="mt-2 text-xs italic text-muted-foreground">Note: {viewing.notes}</p>}</div>
              <div className="rounded-xl border border-border p-4"><h4 className="font-bold">Payment</h4><p className="mt-1 text-sm">Method: <strong className="uppercase">{viewing.payment_method}</strong><br/>TXN: <strong>{viewing.transaction_id}</strong></p>{urls[viewing.id] && <a href={urls[viewing.id]} target="_blank" rel="noreferrer"><img src={urls[viewing.id]} alt="Payment" className="mt-2 max-h-40 rounded-lg border border-border" /></a>}</div>
            </div>
            <div className="mt-4 rounded-xl border border-border p-4">
              <h4 className="font-bold">Items</h4>
              <ul className="mt-2 space-y-1 text-sm">{viewing.items.map((i) => <li key={i.slug} className="flex justify-between"><span>{i.name} × {i.qty}</span><span className="font-semibold">{formatBDT(i.price*i.qty)}</span></li>)}</ul>
              <div className="mt-3 border-t border-border pt-3 text-sm">
                <div className="flex justify-between"><span>Subtotal</span><span>{formatBDT(viewing.subtotal)}</span></div>
                <div className="flex justify-between"><span>Advance paid (delivery)</span><span>{formatBDT(viewing.advance_paid)}</span></div>
                <div className="flex justify-between"><span>Remaining (COD)</span><span>{formatBDT(viewing.remaining_due)}</span></div>
                <div className="mt-1 flex justify-between text-base font-bold"><span>Total</span><span className="text-primary">{formatBDT(viewing.total)}</span></div>
              </div>
            </div>
            {viewing.admin_note && <div className="mt-3 rounded-xl bg-muted p-3 text-sm"><strong>Admin note:</strong> {viewing.admin_note}</div>}
          </div>
        </div>
      )}
    </div>
  );
}
