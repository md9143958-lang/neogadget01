import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Save, EyeOff, Eye } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/categories")({ component: CategoriesPage });

type Cat = { id?: string; slug: string; name: string; emoji: string | null; image_url: string | null; sort_order: number; visible: boolean };

function CategoriesPage() {
  const [rows, setRows] = useState<Cat[]>([]);
  const [draft, setDraft] = useState<Cat>({ slug:"", name:"", emoji:"", image_url:"", sort_order:0, visible:true });

  const load = async () => { const { data } = await supabase.from("categories").select("*").order("sort_order"); setRows((data ?? []) as Cat[]); };
  useEffect(() => { load(); }, []);

  const save = async (r: Cat) => {
    const { id, ...rest } = r;
    const op = id ? supabase.from("categories").update(rest).eq("id", id) : supabase.from("categories").insert(rest);
    const { error } = await op;
    if (error) return toast.error(error.message);
    toast.success("Saved"); load();
    if (!id) setDraft({ slug:"", name:"", emoji:"", image_url:"", sort_order:0, visible:true });
  };
  const del = async (id: string) => { if(!confirm("Delete?")) return; const { error } = await supabase.from("categories").delete().eq("id", id); error?toast.error(error.message):(toast.success("Deleted"), load()); };

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-black">Categories</h1>

      <div className="rounded-2xl border border-border bg-card p-4">
        <h3 className="mb-2 font-bold">New category</h3>
        <div className="grid gap-2 md:grid-cols-5">
          <input placeholder="Slug" value={draft.slug} onChange={(e)=>setDraft({...draft, slug:e.target.value})} className="input" />
          <input placeholder="Name" value={draft.name} onChange={(e)=>setDraft({...draft, name:e.target.value})} className="input" />
          <input placeholder="Emoji" value={draft.emoji ?? ""} onChange={(e)=>setDraft({...draft, emoji:e.target.value})} className="input" />
          <input type="number" placeholder="Sort" value={draft.sort_order} onChange={(e)=>setDraft({...draft, sort_order:Number(e.target.value)})} className="input" />
          <button onClick={()=>save(draft)} className="btn-primary"><Plus className="h-4 w-4" />Add</button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase text-muted-foreground"><tr><th className="px-3 py-2 text-left">Emoji</th><th className="px-3 py-2 text-left">Slug</th><th className="px-3 py-2 text-left">Name</th><th className="px-3 py-2 text-left">Sort</th><th className="px-3 py-2 text-left">Visible</th><th className="px-3 py-2"></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <td className="px-3 py-2"><input value={r.emoji ?? ""} onChange={(e)=>setRows(rows.map((x)=>x.id===r.id?{...x, emoji:e.target.value}:x))} className="input w-16" /></td>
                <td className="px-3 py-2 font-mono text-xs">{r.slug}</td>
                <td className="px-3 py-2"><input value={r.name} onChange={(e)=>setRows(rows.map((x)=>x.id===r.id?{...x, name:e.target.value}:x))} className="input" /></td>
                <td className="px-3 py-2"><input type="number" value={r.sort_order} onChange={(e)=>setRows(rows.map((x)=>x.id===r.id?{...x, sort_order:Number(e.target.value)}:x))} className="input w-20" /></td>
                <td className="px-3 py-2"><button onClick={()=>setRows(rows.map((x)=>x.id===r.id?{...x, visible:!x.visible}:x))} className="rounded-md bg-muted px-2 py-1 text-xs">{r.visible?<Eye className="inline h-3 w-3" />:<EyeOff className="inline h-3 w-3" />} {r.visible?"On":"Off"}</button></td>
                <td className="px-3 py-2"><div className="flex gap-1"><button onClick={()=>save(r)} className="rounded-md bg-emerald-600 px-2 py-1 text-xs text-white"><Save className="inline h-3 w-3" /></button><button onClick={()=>del(r.id!)} className="rounded-md bg-rose-600 px-2 py-1 text-xs text-white"><Trash2 className="inline h-3 w-3" /></button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
