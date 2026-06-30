import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Save, Upload } from "lucide-react";
import { uploadMediaFile, signMediaUrl } from "@/lib/cms";

export const Route = createFileRoute("/_authenticated/admin/banners")({ component: BannersPage });

const SLOTS = ["hero","main","flash","discount","offer","category","brand","promo","ad","popup","footer"] as const;
type Banner = { id?: string; slot: typeof SLOTS[number]; title: string | null; subtitle: string | null; image_url: string; link_url: string | null; cta_text: string | null; sort_order: number; visible: boolean; starts_at: string | null; ends_at: string | null };

function BannersPage() {
  const [rows, setRows] = useState<Banner[]>([]);
  const [urls, setUrls] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<Banner>({ slot:"hero", title:"", subtitle:"", image_url:"", link_url:"", cta_text:"Shop now", sort_order:0, visible:true, starts_at:null, ends_at:null });

  const load = async () => {
    const { data } = await supabase.from("banners").select("*").order("slot").order("sort_order");
    const list = (data ?? []) as Banner[];
    setRows(list);
    const u: Record<string,string> = {};
    await Promise.all(list.map(async (b) => { if (b.image_url) u[b.id!] = await signMediaUrl(b.image_url); }));
    setUrls(u);
  };
  useEffect(() => { load(); }, []);

  const upload = async (e: React.ChangeEvent<HTMLInputElement>, set: (path: string) => void) => {
    const f = e.target.files?.[0]; if (!f) return;
    try { const { path } = await uploadMediaFile(f, "banners"); set(path); toast.success("Uploaded"); }
    catch (err) { toast.error((err as Error).message); }
    e.target.value = "";
  };
  const save = async (r: Banner) => {
    if (!r.image_url) return toast.error("Image required");
    const { id, ...rest } = r;
    const { error } = id ? await supabase.from("banners").update(rest).eq("id", id) : await supabase.from("banners").insert(rest);
    error ? toast.error(error.message) : (toast.success("Saved"), load(), !id && setDraft({ ...draft, title:"", subtitle:"", image_url:"", link_url:"", cta_text:"Shop now" }));
  };
  const del = async (id: string) => { if (!confirm("Delete?")) return; const { error } = await supabase.from("banners").delete().eq("id", id); error?toast.error(error.message):(toast.success("Deleted"), load()); };

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-black">Homepage Banners & Posters</h1>

      <div className="rounded-2xl border border-border bg-card p-4">
        <h3 className="mb-2 font-bold">New banner</h3>
        <div className="grid gap-2 md:grid-cols-3">
          <select value={draft.slot} onChange={(e)=>setDraft({...draft, slot:e.target.value as Banner["slot"]})} className="input">
            {SLOTS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input placeholder="Title" value={draft.title ?? ""} onChange={(e)=>setDraft({...draft, title:e.target.value})} className="input" />
          <input placeholder="Subtitle" value={draft.subtitle ?? ""} onChange={(e)=>setDraft({...draft, subtitle:e.target.value})} className="input" />
          <input placeholder="Link URL" value={draft.link_url ?? ""} onChange={(e)=>setDraft({...draft, link_url:e.target.value})} className="input" />
          <input placeholder="CTA text" value={draft.cta_text ?? ""} onChange={(e)=>setDraft({...draft, cta_text:e.target.value})} className="input" />
          <input type="number" placeholder="Sort" value={draft.sort_order} onChange={(e)=>setDraft({...draft, sort_order:Number(e.target.value)})} className="input" />
          <label className="btn-ghost cursor-pointer md:col-span-2"><Upload className="h-4 w-4" />Upload image<input type="file" accept="image/*" onChange={(e)=>upload(e, (p)=>setDraft({...draft, image_url:p}))} className="hidden" /></label>
          <button onClick={()=>save(draft)} className="btn-primary"><Plus className="h-4 w-4" />Add banner</button>
        </div>
        {draft.image_url && <p className="mt-2 text-xs text-muted-foreground">Image: {draft.image_url}</p>}
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {rows.map((r) => (
          <div key={r.id} className="overflow-hidden rounded-2xl border border-border bg-card">
            {urls[r.id!] && <img src={urls[r.id!]} alt="" className="aspect-[3/2] w-full object-cover" />}
            <div className="space-y-2 p-3">
              <div className="flex items-center justify-between"><span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary uppercase">{r.slot}</span><span className="text-xs text-muted-foreground">Sort {r.sort_order}</span></div>
              <input value={r.title ?? ""} onChange={(e)=>setRows(rows.map((x)=>x.id===r.id?{...x, title:e.target.value}:x))} placeholder="Title" className="input" />
              <input value={r.subtitle ?? ""} onChange={(e)=>setRows(rows.map((x)=>x.id===r.id?{...x, subtitle:e.target.value}:x))} placeholder="Subtitle" className="input" />
              <input value={r.link_url ?? ""} onChange={(e)=>setRows(rows.map((x)=>x.id===r.id?{...x, link_url:e.target.value}:x))} placeholder="Link" className="input" />
              <input value={r.cta_text ?? ""} onChange={(e)=>setRows(rows.map((x)=>x.id===r.id?{...x, cta_text:e.target.value}:x))} placeholder="CTA" className="input" />
              <div className="flex items-center gap-2 text-xs"><label><input type="checkbox" checked={r.visible} onChange={(e)=>setRows(rows.map((x)=>x.id===r.id?{...x, visible:e.target.checked}:x))} /> Visible</label></div>
              <div className="flex flex-wrap gap-1">
                <label className="rounded-md bg-muted px-2 py-1 text-xs cursor-pointer"><Upload className="inline h-3 w-3" /> Replace<input type="file" accept="image/*" className="hidden" onChange={(e)=>upload(e, (p)=>setRows(rows.map((x)=>x.id===r.id?{...x, image_url:p}:x)))} /></label>
                <button onClick={()=>save(r)} className="rounded-md bg-emerald-600 px-2 py-1 text-xs text-white"><Save className="inline h-3 w-3" /> Save</button>
                <button onClick={()=>del(r.id!)} className="rounded-md bg-rose-600 px-2 py-1 text-xs text-white"><Trash2 className="inline h-3 w-3" /> Delete</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
