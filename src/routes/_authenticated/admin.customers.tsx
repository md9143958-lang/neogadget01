import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { formatBDT } from "@/lib/products";

export const Route = createFileRoute("/_authenticated/admin/customers")({ component: CustomersPage });

type C = { phone: string; name: string | null; district: string | null; order_count: number; lifetime_value: number; last_order_at: string; first_order_at: string };

function CustomersPage() {
  const [rows, setRows] = useState<C[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [open, setOpen] = useState<C | null>(null);
  const [q, setQ] = useState("");
  useEffect(() => { (async () => {
    const { data } = await supabase.from("customers").select("*").order("last_order_at",{ ascending:false });
    setRows((data ?? []) as C[]);
  })(); }, []);
  useEffect(() => { if (!open) return; (async () => {
    const { data } = await supabase.from("orders").select("order_code,total,status,created_at,items").eq("phone", open.phone).order("created_at",{ ascending:false });
    setOrders(data ?? []);
  })(); }, [open]);
  const filtered = rows.filter((r) => q==="" || r.phone.includes(q) || (r.name ?? "").toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="font-display text-2xl font-black">Customers ({rows.length})</h1>
      <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search name / phone" className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm" /></div>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase text-muted-foreground"><tr><th className="px-3 py-2 text-left">Name</th><th className="px-3 py-2 text-left">Phone</th><th className="px-3 py-2 text-left">District</th><th className="px-3 py-2 text-right">Orders</th><th className="px-3 py-2 text-right">Lifetime value</th><th className="px-3 py-2 text-left">Last order</th></tr></thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.phone} className="cursor-pointer border-t border-border hover:bg-muted/40" onClick={()=>setOpen(r)}>
                <td className="px-3 py-2 font-semibold">{r.name}</td>
                <td className="px-3 py-2">{r.phone}</td>
                <td className="px-3 py-2">{r.district}</td>
                <td className="px-3 py-2 text-right">{r.order_count}</td>
                <td className="px-3 py-2 text-right font-bold">{formatBDT(Number(r.lifetime_value))}</td>
                <td className="px-3 py-2 text-xs">{new Date(r.last_order_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={()=>setOpen(null)}>
          <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-background p-6" onClick={(e)=>e.stopPropagation()}>
            <h3 className="font-display text-xl font-black">{open.name}</h3>
            <p className="text-sm text-muted-foreground">{open.phone} · {open.district}</p>
            <p className="mt-1 text-xs text-muted-foreground">First order: {new Date(open.first_order_at).toLocaleDateString()} · {open.order_count} orders · {formatBDT(Number(open.lifetime_value))} lifetime</p>
            <div className="mt-4 space-y-2">
              {orders.map((o) => (
                <div key={o.order_code} className="rounded-xl border border-border p-3 text-sm">
                  <div className="flex justify-between"><span className="font-bold text-primary">{o.order_code}</span><span className="font-semibold">{formatBDT(Number(o.total))}</span></div>
                  <div className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString()} · <span className="capitalize">{o.status.replace(/_/g," ")}</span></div>
                  <ul className="mt-1 text-xs">{(o.items as any[]).map((it) => <li key={it.slug}>· {it.name} × {it.qty}</li>)}</ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
