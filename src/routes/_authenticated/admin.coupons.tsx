import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Save, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/coupons")({ component: CouponsPage });

type Coupon = { id?: string; code: string; type: "percent"|"fixed"|"bogo"|"free_shipping"; value: number; min_subtotal: number; max_uses: number | null; starts_at: string | null; ends_at: string | null; active: boolean; description: string | null };

function toLocal(s: string | null) { return s ? s.slice(0,16) : ""; }
function toIso(s: string) { return s ? new Date(s).toISOString() : null as any; }

function CouponsPage() {
  const [rows, setRows] = useState<Coupon[]>([]);
  const [draft, setDraft] = useState<Coupon>({ code:"", type:"percent", value:10, min_subtotal:0, max_uses:null, starts_at:null, ends_at:null, active:true, description:"" });
  const load = async () => { const { data } = await supabase.from("coupons").select("*").order("created_at",{ ascending:false }); setRows((data ?? []) as Coupon[]); };
  useEffect(() => { load(); }, []);
  const save = async (r: Coupon) => {
    const { id, ...rest } = r as any;
    rest.code = String(rest.code).toUpperCase();
    const { error } = id ? await supabase.from("coupons").update(rest).eq("id", id) : await supabase.from("coupons").insert(rest);
    error ? toast.error(error.message) : (toast.success("Saved"), load(), !id && setDraft({ ...draft, code:"" }));
  };
  const del = async (id: string) => { if(!confirm("Delete?")) return; const { error } = await supabase.from("coupons").delete().eq("id", id); error?toast.error(error.message):(toast.success("Deleted"), load()); };

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-black">Coupons & Promotions</h1>
      <div className="rounded-2xl border border-border bg-card p-4">
        <h3 className="mb-2 font-bold">New coupon</h3>
        <div className="grid gap-2 md:grid-cols-4">
          <input placeholder="CODE" value={draft.code} onChange={(e)=>setDraft({...draft, code:e.target.value.toUpperCase()})} className="input font-mono" />
          <select value={draft.type} onChange={(e)=>setDraft({...draft, type:e.target.value as Coupon["type"]})} className="input">
            <option value="percent">% Discount</option>
            <option value="fixed">Fixed amount (BDT)</option>
            <option value="bogo">Buy one get one</option>
            <option value="free_shipping">Free shipping</option>
          </select>
          <input type="number" placeholder="Value" value={draft.value} onChange={(e)=>setDraft({...draft, value:Number(e.target.value)})} className="input" />
          <input type="number" placeholder="Min subtotal" value={draft.min_subtotal} onChange={(e)=>setDraft({...draft, min_subtotal:Number(e.target.value)})} className="input" />
          <input type="datetime-local" value={toLocal(draft.starts_at)} onChange={(e)=>setDraft({...draft, starts_at:toIso(e.target.value)})} className="input" />
          <input type="datetime-local" value={toLocal(draft.ends_at)} onChange={(e)=>setDraft({...draft, ends_at:toIso(e.target.value)})} className="input" />
          <input type="number" placeholder="Max uses" value={draft.max_uses ?? ""} onChange={(e)=>setDraft({...draft, max_uses:e.target.value?Number(e.target.value):null})} className="input" />
          <button onClick={()=>save(draft)} className="btn-primary"><Plus className="h-4 w-4" />Add coupon</button>
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase text-muted-foreground"><tr><th className="px-3 py-2 text-left">Code</th><th className="px-3 py-2 text-left">Type</th><th className="px-3 py-2 text-right">Value</th><th className="px-3 py-2 text-right">Min</th><th className="px-3 py-2 text-left">Window</th><th className="px-3 py-2 text-left">Used</th><th className="px-3 py-2"></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <td className="px-3 py-2 font-mono font-bold">{r.code}</td>
                <td className="px-3 py-2 text-xs uppercase">{r.type}</td>
                <td className="px-3 py-2 text-right">{r.type==="percent"?`${r.value}%`:r.value}</td>
                <td className="px-3 py-2 text-right">{r.min_subtotal}</td>
                <td className="px-3 py-2 text-xs">{r.starts_at?new Date(r.starts_at).toLocaleDateString():"—"} → {r.ends_at?new Date(r.ends_at).toLocaleDateString():"∞"}</td>
                <td className="px-3 py-2 text-xs"><label className="flex items-center gap-1"><input type="checkbox" checked={r.active} onChange={(e)=>setRows(rows.map((x)=>x.id===r.id?{...x, active:e.target.checked}:x))} /> Active</label></td>
                <td className="px-3 py-2"><div className="flex gap-1"><button onClick={()=>save(r)} className="rounded-md bg-emerald-600 px-2 py-1 text-xs text-white"><Save className="inline h-3 w-3" /></button><button onClick={()=>del(r.id!)} className="rounded-md bg-rose-600 px-2 py-1 text-xs text-white"><Trash2 className="inline h-3 w-3" /></button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
