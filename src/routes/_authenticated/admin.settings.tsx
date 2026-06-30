import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Save } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/settings")({ component: SettingsPage });

type Setting = { key: string; value: any };
const KEYS = [
  { key: "contact", label: "Contact information", fields: [
    { k: "email", label: "Email" }, { k: "phone", label: "Phone" }, { k: "whatsapp", label: "WhatsApp" }, { k: "address", label: "Address", area: true },
  ]},
  { key: "delivery", label: "Delivery charges (BDT)", fields: [
    { k: "inside_dhaka", label: "Inside Dhaka", num: true }, { k: "outside_dhaka", label: "Outside Dhaka", num: true },
  ]},
  { key: "payment", label: "Payment numbers", fields: [
    { k: "bkash", label: "bKash" }, { k: "nagad", label: "Nagad" }, { k: "instructions", label: "Instructions to customer", area: true },
  ]},
  { key: "homepage", label: "Homepage", fields: [
    { k: "hero_title", label: "Hero title" }, { k: "hero_subtitle", label: "Hero subtitle", area: true },
  ]},
  { key: "about", label: "About page", fields: [
    { k: "title", label: "Title" }, { k: "body", label: "Body", area: true, big: true },
  ]},
  { key: "footer", label: "Footer", fields: [
    { k: "tagline", label: "Tagline" }, { k: "copyright", label: "Copyright text" },
  ]},
  { key: "legal_privacy", label: "Privacy policy", fields: [{ k: "body", label: "Body", area: true, big: true }]},
  { key: "legal_terms", label: "Terms & conditions", fields: [{ k: "body", label: "Body", area: true, big: true }]},
  { key: "legal_return", label: "Return & refund policy", fields: [{ k: "body", label: "Body", area: true, big: true }]},
  { key: "legal_shipping", label: "Shipping policy", fields: [{ k: "body", label: "Body", area: true, big: true }]},
] as const;

function SettingsPage() {
  const [state, setState] = useState<Record<string, any>>({});
  const [faq, setFaq] = useState<{ q: string; a: string }[]>([]);
  const load = async () => {
    const { data } = await supabase.from("site_settings").select("*");
    const map: Record<string, any> = {};
    (data ?? []).forEach((r: Setting) => { map[r.key] = r.value ?? {}; });
    setState(map);
    setFaq((map.faq?.items ?? []) as { q: string; a: string }[]);
  };
  useEffect(() => { load(); }, []);

  const save = async (key: string, value: any) => {
    const { error } = await supabase.from("site_settings").upsert({ key, value });
    error ? toast.error(error.message) : toast.success(`${key} saved`);
  };
  const update = (key: string, field: string, v: any) => setState({ ...state, [key]: { ...(state[key] ?? {}), [field]: v } });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-black">Site Settings</h1>
      {KEYS.map((sec) => (
        <section key={sec.key} className="rounded-2xl border border-border bg-card p-4">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">{sec.label}</h2><button onClick={()=>save(sec.key, state[sec.key] ?? {})} className="btn-primary"><Save className="h-4 w-4" />Save</button></div>
          <div className="grid gap-3 md:grid-cols-2">
            {sec.fields.map((f: any) => (
              <label key={f.k} className={f.big ? "md:col-span-2" : ""}>
                <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-muted-foreground">{f.label}</span>
                {f.area
                  ? <textarea rows={f.big?8:3} value={state[sec.key]?.[f.k] ?? ""} onChange={(e)=>update(sec.key, f.k, e.target.value)} className="input" />
                  : <input type={f.num?"number":"text"} value={state[sec.key]?.[f.k] ?? ""} onChange={(e)=>update(sec.key, f.k, f.num?Number(e.target.value):e.target.value)} className="input" />}
              </label>
            ))}
          </div>
        </section>
      ))}

      <section className="rounded-2xl border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">FAQ</h2>
          <div className="flex gap-2">
            <button onClick={()=>setFaq([...faq, { q:"", a:"" }])} className="btn-ghost">+ Add</button>
            <button onClick={()=>save("faq", { items: faq })} className="btn-primary"><Save className="h-4 w-4" />Save FAQ</button>
          </div>
        </div>
        <div className="space-y-2">
          {faq.map((it, i) => (
            <div key={i} className="rounded-xl border border-border p-3">
              <input placeholder="Question" value={it.q} onChange={(e)=>setFaq(faq.map((x,j)=>j===i?{...x, q:e.target.value}:x))} className="input mb-2" />
              <textarea placeholder="Answer" rows={2} value={it.a} onChange={(e)=>setFaq(faq.map((x,j)=>j===i?{...x, a:e.target.value}:x))} className="input" />
              <button onClick={()=>setFaq(faq.filter((_,j)=>j!==i))} className="mt-2 text-xs text-rose-600">Remove</button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
