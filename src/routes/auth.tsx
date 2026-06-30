import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PageHeader } from "@/components/PageHeader";
import { toast } from "sonner";
import { Shield } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Admin Sign In — NeoGadgetBD" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) nav({ to: "/admin" });
    });
  }, [nav]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
      if (error) throw error;
      toast.success("Signed in");
      nav({ to: "/admin" });
    } catch (err) {
      toast.error((err as Error).message);
    } finally { setBusy(false); }
  };

  return (
    <>
      <PageHeader title="Admin Portal" subtitle="Authorized personnel only" crumbs={[{ label: "Auth" }]} />
      <section className="container-x py-12">
        <div className="mx-auto max-w-md rounded-3xl border border-border bg-card p-8 shadow-card">
          <div className="mb-6 flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><Shield className="h-6 w-6" /></div>
            <div>
              <h2 className="font-display text-2xl font-black">Admin Sign In</h2>
              <p className="text-xs text-muted-foreground">NeoGadgetBD secure portal</p>
            </div>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Email</span>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-muted-foreground">Password</span>
              <input required minLength={6} type="password" value={pw} onChange={(e) => setPw(e.target.value)} className="w-full rounded-lg border border-border bg-background px-3 py-2.5 outline-none focus:border-primary" />
            </label>
            <button disabled={busy} className="btn-primary w-full !py-3">{busy ? "Please wait…" : "Sign In"}</button>
          </form>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Public sign-ups are disabled. This portal is restricted to the store administrator.
          </p>
          <Link to="/" className="mt-2 block text-center text-xs text-muted-foreground hover:text-primary">← Back to store</Link>
        </div>
      </section>
    </>
  );
}
