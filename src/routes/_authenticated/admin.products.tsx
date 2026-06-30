import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Plus, Trash2, Copy, Eye, EyeOff, Pencil, Save, X, Upload } from "lucide-react";
import { formatBDT } from "@/lib/products";
import { uploadMediaFile, signMediaUrl } from "@/lib/cms";

export const Route = createFileRoute("/_authenticated/admin/products")({ component: ProductsPage });

type Product = {
  id: string; slug: string; name: string; brand: string | null; category_slug: string | null;
  description: string | null; short_description: string | null;
  price: number; regular_price: number; stock: number; in_stock: boolean; visible: boolean;
  images: string[]; video_url: string | null; tags: string[]; rating: number; reviews: number; sort_order: number;
};
type Cat = { slug: string; name: string };
type Brand = { slug: string; name: string };

const empty: Partial<Product> = { slug:"", name:"", brand:"", category_slug:"", description:"", price:0, regular_price:0, stock:0, in_stock:true, visible:true, images:[], tags:[] };

function slugify(s: string) { return s.toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,""); }

function ProductsPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [cats, setCats] = useState<Cat[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [q, setQ] = useState("");

  const load = async () => {
    const [{ data: p }, { data: c }, { data: b }] = await Promise.all([
      supabase.from("products").select("*").order("sort_order").order("created_at",{ ascending:false }),
      supabase.from("categories").select("slug,name").order("sort_order"),
      supabase.from("brands").select("slug,name").order("sort_order"),
    ]);
    setItems((p ?? []) as unknown as Product[]);
    setCats((c ?? []) as Cat[]);
    setBrands((b ?? []) as Brand[]);
  };
  useEffect(() => { load(); }, []);

  const save = async () => {
    if (!editing) return;
    const row = { ...editing, slug: editing.slug || slugify(editing.name ?? "") };
    if (!row.slug || !row.name) return toast.error("Name and slug required");
    const { id, ...rest } = row as any;
    const op = id
      ? supabase.from("products").update(rest).eq("id", id)
      : supabase.from("products").insert(rest);
    const { error } = await op;
    if (error) return toast.error(error.message);
    toast.success("Saved"); setEditing(null); load();
  };

  const del = async (p: Product) => {
    if (!confirm(`Delete "${p.name}"?`)) return;
    const { error } = await supabase.from("products").delete().eq("id", p.id);
    error ? toast.error(error.message) : (toast.success("Deleted"), load());
  };
  const duplicate = async (p: Product) => {
    const copy: any = { ...p, id: undefined, slug: p.slug + "-copy-" + Math.random().toString(36).slice(2,5), name: p.name + " (Copy)" };
    delete copy.id;
    const { error } = await supabase.from("products").insert(copy);
    error ? toast.error(error.message) : (toast.success("Duplicated"), load());
  };
  const toggle = async (p: Product, field: "visible" | "in_stock") => {
    const { error } = await supabase.from("products").update({ [field]: !p[field] } as any).eq("id", p.id);
    error ? toast.error(error.message) : load();
  };

  const filtered = items.filter((p) => q === "" || p.name.toLowerCase().includes(q.toLowerCase()) || p.slug.includes(q));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-black">Products ({items.length})</h1>
        <div className="flex gap-2">
          <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search…" className="rounded-lg border border-border bg-background px-3 py-1.5 text-sm" />
          <button onClick={()=>setEditing(empty)} className="btn-primary"><Plus className="h-4 w-4" />New Product</button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-xs uppercase text-muted-foreground"><tr>
            <th className="px-3 py-2 text-left">Product</th><th className="px-3 py-2 text-left">Category</th><th className="px-3 py-2 text-right">Price</th><th className="px-3 py-2 text-right">Stock</th><th className="px-3 py-2 text-left">Status</th><th className="px-3 py-2 text-left">Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="px-3 py-2"><div className="font-semibold">{p.name}</div><div className="text-xs text-muted-foreground">{p.slug} · {p.brand}</div></td>
                <td className="px-3 py-2 text-xs">{p.category_slug}</td>
                <td className="px-3 py-2 text-right"><div className="font-bold">{formatBDT(Number(p.price))}</div>{Number(p.regular_price) > Number(p.price) && <div className="text-xs text-muted-foreground line-through">{formatBDT(Number(p.regular_price))}</div>}</td>
                <td className={`px-3 py-2 text-right font-semibold ${p.stock<=5?"text-rose-600":""}`}>{p.stock}</td>
                <td className="px-3 py-2 text-xs">
                  <div className={`mb-1 inline-block rounded-full px-2 py-0.5 ${p.visible?"bg-emerald-500/15 text-emerald-700":"bg-zinc-500/15 text-zinc-700"}`}>{p.visible?"Visible":"Hidden"}</div>
                  <div className={`inline-block rounded-full px-2 py-0.5 ${p.in_stock?"bg-emerald-500/15 text-emerald-700":"bg-rose-500/15 text-rose-700"}`}>{p.in_stock?"In stock":"Out of stock"}</div>
                </td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-1">
                    <button onClick={()=>setEditing(p)} className="rounded-md bg-muted px-2 py-1 text-xs"><Pencil className="inline h-3 w-3" /> Edit</button>
                    <button onClick={()=>toggle(p,"visible")} className="rounded-md bg-muted px-2 py-1 text-xs">{p.visible?<EyeOff className="inline h-3 w-3" />:<Eye className="inline h-3 w-3" />}</button>
                    <button onClick={()=>toggle(p,"in_stock")} className="rounded-md bg-muted px-2 py-1 text-xs">{p.in_stock?"OOS":"In stock"}</button>
                    <button onClick={()=>duplicate(p)} className="rounded-md bg-muted px-2 py-1 text-xs"><Copy className="inline h-3 w-3" /></button>
                    <button onClick={()=>del(p)} className="rounded-md bg-rose-600 px-2 py-1 text-xs text-white"><Trash2 className="inline h-3 w-3" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && <ProductEditor row={editing} cats={cats} brands={brands} onClose={()=>setEditing(null)} onSave={save} setRow={setEditing} />}
    </div>
  );
}

function ProductEditor({ row, cats, brands, setRow, onClose, onSave }: { row: Partial<Product>; cats: Cat[]; brands: Brand[]; setRow: (r: Partial<Product>) => void; onClose: () => void; onSave: () => void }) {
  const [imgs, setImgs] = useState<{ path: string; url: string }[]>([]);
  useEffect(() => { (async () => {
    const list = (row.images ?? []) as string[];
    const out = await Promise.all(list.map(async (p) => ({ path: p, url: /^https?:/.test(p) ? p : await signMediaUrl(p) })));
    setImgs(out);
  })(); }, [row.images]);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    for (const f of files) {
      try {
        const { path } = await uploadMediaFile(f, `products/${row.slug || "new"}`);
        const next = [ ...(row.images ?? []), path ];
        setRow({ ...row, images: next });
      } catch (err) { toast.error((err as Error).message); }
    }
    e.target.value = "";
  };
  const removeImg = (idx: number) => setRow({ ...row, images: (row.images ?? []).filter((_, i) => i !== idx) });
  const move = (idx: number, dir: -1 | 1) => {
    const arr = [...(row.images ?? [])];
    const j = idx + dir; if (j < 0 || j >= arr.length) return;
    [arr[idx], arr[j]] = [arr[j], arr[idx]];
    setRow({ ...row, images: arr });
  };
  const set = (k: keyof Product, v: any) => setRow({ ...row, [k]: v });
  const discount = Number(row.regular_price) > Number(row.price) ? Math.round(((Number(row.regular_price)-Number(row.price))/Number(row.regular_price))*100) : 0;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-3xl overflow-auto rounded-2xl bg-background p-6" onClick={(e)=>e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-display text-xl font-black">{row.id ? "Edit product" : "New product"}</h3>
          <button onClick={onClose} className="rounded-lg p-2 hover:bg-muted"><X className="h-5 w-5" /></button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          <Field label="Name"><input value={row.name ?? ""} onChange={(e)=>set("name", e.target.value)} className="input" /></Field>
          <Field label="Slug"><input value={row.slug ?? ""} onChange={(e)=>set("slug", e.target.value)} placeholder="auto from name" className="input" /></Field>
          <Field label="Brand">
            <select value={row.brand ?? ""} onChange={(e)=>set("brand", e.target.value)} className="input">
              <option value="">—</option>
              {brands.map((b) => <option key={b.slug} value={b.name}>{b.name}</option>)}
            </select>
          </Field>
          <Field label="Category">
            <select value={row.category_slug ?? ""} onChange={(e)=>set("category_slug", e.target.value)} className="input">
              <option value="">—</option>
              {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Price (BDT)"><input type="number" value={row.price ?? 0} onChange={(e)=>set("price", Number(e.target.value))} className="input" /></Field>
          <Field label={`Regular price (BDT)${discount?` · ${discount}% off`:""}`}><input type="number" value={row.regular_price ?? 0} onChange={(e)=>set("regular_price", Number(e.target.value))} className="input" /></Field>
          <Field label="Stock"><input type="number" value={row.stock ?? 0} onChange={(e)=>set("stock", Number(e.target.value))} className="input" /></Field>
          <Field label="Video URL (optional)"><input value={row.video_url ?? ""} onChange={(e)=>set("video_url", e.target.value)} placeholder="YouTube / mp4" className="input" /></Field>
          <Field label="Short description" full><input value={row.short_description ?? ""} onChange={(e)=>set("short_description", e.target.value)} className="input" /></Field>
          <Field label="Full description" full><textarea rows={4} value={row.description ?? ""} onChange={(e)=>set("description", e.target.value)} className="input" /></Field>
          <Field label="Tags (comma separated: flash, new, best, deal)" full>
            <input value={(row.tags ?? []).join(", ")} onChange={(e)=>set("tags", e.target.value.split(",").map((t)=>t.trim()).filter(Boolean))} className="input" />
          </Field>
          <Field label="Visibility"><label className="flex items-center gap-2"><input type="checkbox" checked={!!row.visible} onChange={(e)=>set("visible", e.target.checked)} /> Show on storefront</label></Field>
          <Field label="Stock status"><label className="flex items-center gap-2"><input type="checkbox" checked={!!row.in_stock} onChange={(e)=>set("in_stock", e.target.checked)} /> In stock</label></Field>
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="font-bold">Images ({imgs.length})</div>
            <label className="btn-ghost cursor-pointer"><Upload className="h-4 w-4" />Upload<input type="file" multiple accept="image/*" onChange={onFile} className="hidden" /></label>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {imgs.map((im, i) => (
              <div key={im.path} className="group relative overflow-hidden rounded-xl border border-border">
                <img src={im.url} alt="" className="aspect-square w-full object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/60 p-1 text-xs text-white opacity-0 transition group-hover:opacity-100">
                  <div className="flex gap-1"><button onClick={()=>move(i,-1)} className="rounded bg-white/20 px-1">←</button><button onClick={()=>move(i,1)} className="rounded bg-white/20 px-1">→</button></div>
                  <button onClick={()=>removeImg(i)} className="rounded bg-rose-600 px-1">Del</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost">Cancel</button>
          <button onClick={onSave} className="btn-primary"><Save className="h-4 w-4" />Save product</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, full, children }: { label: string; full?: boolean; children: React.ReactNode }) {
  return <label className={`block ${full ? "md:col-span-2" : ""}`}><span className="mb-1 block text-xs font-bold uppercase tracking-wider text-muted-foreground">{label}</span>{children}</label>;
}
