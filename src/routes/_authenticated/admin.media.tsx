import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Upload, Trash2, Copy, Folder } from "lucide-react";
import { uploadMediaFile, signMediaUrl, deleteMedia } from "@/lib/cms";

export const Route = createFileRoute("/_authenticated/admin/media")({ component: MediaPage });

type M = { id: string; folder: string; filename: string; path: string; url: string; mime: string | null; size_bytes: number | null; created_at: string };

function MediaPage() {
  const [items, setItems] = useState<M[]>([]);
  const [folder, setFolder] = useState("all");
  const [newFolder, setNewFolder] = useState("uploads");
  const [signed, setSigned] = useState<Record<string,string>>({});

  const load = async () => {
    const { data } = await supabase.from("media").select("*").order("created_at",{ ascending:false });
    const list = (data ?? []) as M[]; setItems(list);
    const u: Record<string,string> = {};
    await Promise.all(list.map(async (m) => { u[m.id] = await signMediaUrl(m.path); }));
    setSigned(u);
  };
  useEffect(() => { load(); }, []);

  const folders = Array.from(new Set(items.map((m) => m.folder))).sort();
  const filtered = items.filter((m) => folder === "all" || m.folder === folder);

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    for (const f of files) {
      try { await uploadMediaFile(f, newFolder); } catch (err) { toast.error((err as Error).message); }
    }
    toast.success(`Uploaded ${files.length}`); load();
    e.target.value = "";
  };
  const del = async (m: M) => { if (!confirm(`Delete ${m.filename}?`)) return; await deleteMedia(m.id, m.path); toast.success("Deleted"); load(); };
  const copyPath = (m: M) => { navigator.clipboard.writeText(m.path); toast.success("Path copied"); };

  return (
    <div className="space-y-4">
      <h1 className="font-display text-2xl font-black">Media Library</h1>

      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Folder className="h-4 w-4 text-muted-foreground" />
          <input value={newFolder} onChange={(e)=>setNewFolder(e.target.value)} placeholder="Folder" className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm" />
          <label className="btn-primary cursor-pointer"><Upload className="h-4 w-4" />Upload files<input type="file" multiple accept="image/*,video/*" onChange={upload} className="hidden" /></label>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={()=>setFolder("all")} className={`rounded-full px-3 py-1 text-xs font-bold ${folder==="all"?"bg-primary text-primary-foreground":"bg-muted"}`}>All ({items.length})</button>
        {folders.map((f) => <button key={f} onClick={()=>setFolder(f)} className={`rounded-full px-3 py-1 text-xs font-bold ${folder===f?"bg-primary text-primary-foreground":"bg-muted"}`}>{f} ({items.filter((m)=>m.folder===f).length})</button>)}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {filtered.map((m) => (
          <div key={m.id} className="group overflow-hidden rounded-xl border border-border bg-card">
            {m.mime?.startsWith("image/") ? <img src={signed[m.id]} alt={m.filename} className="aspect-square w-full object-cover" /> : <div className="grid aspect-square place-items-center bg-muted text-xs text-muted-foreground">{m.mime}</div>}
            <div className="p-2">
              <div className="truncate text-xs font-semibold" title={m.filename}>{m.filename}</div>
              <div className="text-[10px] text-muted-foreground">{m.folder} · {m.size_bytes?Math.round(m.size_bytes/1024)+"KB":""}</div>
              <div className="mt-1 flex gap-1">
                <button onClick={()=>copyPath(m)} className="flex-1 rounded bg-muted px-1.5 py-0.5 text-[10px]"><Copy className="inline h-3 w-3" /></button>
                <button onClick={()=>del(m)} className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] text-white"><Trash2 className="inline h-3 w-3" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
