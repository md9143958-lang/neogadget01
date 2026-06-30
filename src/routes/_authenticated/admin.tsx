import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { LayoutDashboard, ShoppingBag, Package, Tags, Award, Image as ImageIcon, Ticket, Users, Folder, Settings, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — NeoGadgetBD" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

const NAV: { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean }[] = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/brands", label: "Brands", icon: Award },
  { to: "/admin/banners", label: "Banners", icon: ImageIcon },
  { to: "/admin/coupons", label: "Coupons", icon: Ticket },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/media", label: "Media", icon: Folder },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];


function AdminLayout() {
  const { isAdmin, loading, user } = useAuth();
  const nav = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  if (loading) return <div className="container-x py-20 text-center text-muted-foreground">Loading…</div>;
  if (!isAdmin) return (
    <section className="container-x py-20 text-center">
      <h2 className="font-display text-2xl font-black">Access denied</h2>
      <p className="mt-2 text-muted-foreground">Signed in as {user?.email}. This account is not an admin.</p>
      <button onClick={async () => { await supabase.auth.signOut(); nav({ to: "/auth" }); }} className="btn-primary mt-6">Sign out</button>
    </section>
  );

  const isActive = (to: string, exact?: boolean) => exact ? path === to : (path === to || path.startsWith(to + "/"));

  return (
    <div className="min-h-[calc(100vh-4rem)] grid grid-cols-1 md:grid-cols-[240px_1fr]">
      {/* Sidebar */}
      <aside className={`${open ? "fixed inset-0 z-40 bg-background" : "hidden"} md:static md:block border-r border-border bg-card`}>
        <div className="flex h-14 items-center justify-between px-4 md:hidden">
          <div className="font-display font-black text-primary">Admin</div>
          <button onClick={() => setOpen(false)} className="rounded-md p-2 hover:bg-muted"><X className="h-5 w-5" /></button>
        </div>
        <div className="hidden md:flex h-14 items-center px-4 font-display text-lg font-black text-primary">NeoGadget Admin</div>
        <nav className="flex flex-col gap-1 p-3">
          {NAV.map((n) => {
            const Icon = n.icon;
            const active = isActive(n.to, n.exact);
            return (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition ${active ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}>
                <Icon className="h-4 w-4" />{n.label}
              </Link>
            );
          })}
          <button onClick={async () => {
            const np = prompt("New password (min 8 chars):");
            if (!np) return;
            if (np.length < 8) return toast.error("Minimum 8 characters");
            const { error } = await supabase.auth.updateUser({ password: np });
            error ? toast.error(error.message) : toast.success("Password updated");
          }} className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-muted">
            <Settings className="h-4 w-4" /> Change password
          </button>
          <button onClick={async () => { await supabase.auth.signOut(); nav({ to: "/auth" }); }}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-rose-600 hover:bg-rose-500/10">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </nav>
      </aside>

      {/* Main */}
      <main className="min-w-0">
        <div className="flex h-14 items-center gap-3 border-b border-border px-4 md:hidden">
          <button onClick={() => setOpen(true)} className="rounded-md p-2 hover:bg-muted"><Menu className="h-5 w-5" /></button>
          <div className="font-display font-black text-primary">NeoGadget Admin</div>
        </div>
        <div className="p-4 md:p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
