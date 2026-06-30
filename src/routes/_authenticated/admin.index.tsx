import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ShoppingBag, Package, Users, Banknote, Clock, AlertTriangle, TrendingUp } from "lucide-react";
import { formatBDT } from "@/lib/products";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: AdminDashboard,
});

type Stats = {
  products: number; orders: number; pending: number; customers: number;
  revenue: number; today: number; month: number; lowStock: number;
};

function AdminDashboard() {
  const [s, setS] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<{ order_code: string; customer_name: string; total: number; status: string; created_at: string }[]>([]);

  useEffect(() => { (async () => {
    const today = new Date(); today.setHours(0,0,0,0);
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0);
    const [{ count: pCount }, { count: oCount }, { count: pendingCount }, { data: orders }, { data: lowStock }, { data: customers }] = await Promise.all([
      supabase.from("products").select("id", { count: "exact", head: true }),
      supabase.from("orders").select("id", { count: "exact", head: true }),
      supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending_verification"),
      supabase.from("orders").select("total,status,created_at,order_code,customer_name").order("created_at", { ascending: false }),
      supabase.from("products").select("id,stock,name,slug").lte("stock", 5).eq("visible", true),
      supabase.from("customers").select("phone"),
    ]);
    const all = orders ?? [];
    const paid = all.filter((o) => ["confirmed","processing","shipped","delivered"].includes(o.status));
    setS({
      products: pCount ?? 0,
      orders: oCount ?? 0,
      pending: pendingCount ?? 0,
      customers: customers?.length ?? 0,
      revenue: paid.reduce((a, o) => a + Number(o.total), 0),
      today: paid.filter((o) => new Date(o.created_at) >= today).reduce((a, o) => a + Number(o.total), 0),
      month: paid.filter((o) => new Date(o.created_at) >= monthStart).reduce((a, o) => a + Number(o.total), 0),
      lowStock: lowStock?.length ?? 0,
    });
    setRecent(all.slice(0, 6) as never);
  })(); }, []);

  if (!s) return <div className="text-center text-muted-foreground">Loading metrics…</div>;
  const cards = [
    { label: "Total Products", value: s.products, icon: Package, link: "/admin/products" as const },
    { label: "Total Orders", value: s.orders, icon: ShoppingBag, link: "/admin/orders" as const },
    { label: "Pending Verification", value: s.pending, icon: Clock, link: "/admin/orders" as const, accent: "text-amber-600" },
    { label: "Customers", value: s.customers, icon: Users, link: "/admin/customers" as const },
    { label: "Total Revenue", value: formatBDT(s.revenue), icon: Banknote, link: "/admin/orders" as const, accent: "text-emerald-600" },
    { label: "Today’s Sales", value: formatBDT(s.today), icon: TrendingUp, link: "/admin/orders" as const },
    { label: "This Month", value: formatBDT(s.month), icon: TrendingUp, link: "/admin/orders" as const },
    { label: "Low Stock (≤5)", value: s.lowStock, icon: AlertTriangle, link: "/admin/products" as const, accent: "text-rose-600" },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-black">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} to={c.link} className="rounded-2xl border border-border bg-card p-4 transition hover:shadow-card">
              <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{c.label}</span><Icon className="h-4 w-4 text-muted-foreground" /></div>
              <div className={`mt-2 font-display text-2xl font-black ${c.accent ?? ""}`}>{c.value}</div>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-display text-lg font-black">Recent orders</h2><Link to="/admin/orders" className="text-sm font-semibold text-primary">View all →</Link></div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs uppercase text-muted-foreground"><tr><th className="px-2 py-2 text-left">Order</th><th className="px-2 py-2 text-left">Customer</th><th className="px-2 py-2 text-right">Total</th><th className="px-2 py-2 text-left">Status</th></tr></thead>
            <tbody>
              {recent.length === 0 && <tr><td colSpan={4} className="py-6 text-center text-muted-foreground">No orders yet</td></tr>}
              {recent.map((r) => (
                <tr key={r.order_code} className="border-t border-border">
                  <td className="px-2 py-2 font-bold text-primary">{r.order_code}</td>
                  <td className="px-2 py-2">{r.customer_name}</td>
                  <td className="px-2 py-2 text-right font-semibold">{formatBDT(Number(r.total))}</td>
                  <td className="px-2 py-2 capitalize">{r.status.replace(/_/g, " ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
