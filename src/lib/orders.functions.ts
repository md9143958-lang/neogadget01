import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/integrations/supabase/types";


const ADMIN_EMAIL = "f87082555@gmail.com";

const itemInputSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  qty: z.number().int().positive().max(99),
});

const createSchema = z.object({
  customer_name: z.string().trim().min(2).max(80),
  phone: z.string().regex(/^01[3-9]\d{8}$/),
  address: z.string().trim().min(8).max(300),
  district: z.string().min(1).max(60),
  notes: z.string().max(300).optional().nullable(),
  items: z.array(itemInputSchema).min(1).max(50),
  payment_method: z.enum(["bkash", "nagad"]),
  transaction_id: z.string().trim().min(4).max(40),
  payment_screenshot_url: z.string().min(4).max(500),
});

function serverClient() {
  return createClient<Database>(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    { auth: { storage: undefined, persistSession: false, autoRefreshToken: false } },
  );
}

function genCode() {
  return "NGB" + Math.floor(100000 + Math.random() * 900000);
}

function escHtml(s: unknown) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendAdminEmail(order: Record<string, unknown>, screenshotPublic: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;
  const items = (order.items as { name: string; qty: number; price: number }[])
    .map((i) => `<li>${escHtml(i.name)} × ${escHtml(i.qty)} — ৳${Number(i.price) * Number(i.qty)}</li>`).join("");
  const html = `
    <h2>🆕 New Order — ${escHtml(order.order_code)}</h2>
    <p><strong>Status:</strong> Pending Verification</p>
    <h3>Customer</h3>
    <p>${escHtml(order.customer_name)}<br/>${escHtml(order.phone)}<br/>${escHtml(order.address)}, ${escHtml(order.district)}</p>
    <h3>Items</h3><ul>${items}</ul>
    <p>
      Product Total: ৳${escHtml(order.subtotal)}<br/>
      Delivery Charge (paid in advance): ৳${escHtml(order.delivery_charge)}<br/>
      <strong>Advance Paid Online: ৳${escHtml(order.advance_paid)}</strong><br/>
      <strong style="color:#b45309">Remaining to Collect on Delivery (COD): ৳${escHtml(order.remaining_due)}</strong><br/>
      Total Order Value: ৳${escHtml(order.total)}
    </p>
    <h3>Payment Verification</h3>
    <p>Method: ${escHtml(order.payment_method)}<br/>Transaction ID: <strong>${escHtml(order.transaction_id)}</strong></p>
    <p><a href="${escHtml(screenshotPublic)}">View payment screenshot</a></p>
    <p><em>${escHtml(new Date().toLocaleString("en-BD", { timeZone: "Asia/Dhaka" }))}</em></p>
  `;
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        from: "NeoGadgetBD <onboarding@resend.dev>",
        to: [ADMIN_EMAIL],
        subject: `New Order ${order.order_code} — ৳${order.total}`,
        html,
      }),
    });
  } catch (e) { console.error("email failed", e); }
}

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => createSchema.parse(d))
  .handler(async ({ data }) => {
    const sb = serverClient();
    // Authoritative server-side pricing: prefer live DB catalog, fall back to static seed.
    const slugs = data.items.map((i) => i.slug);
    const { data: dbProducts } = await sb.from("products").select("slug,name,price,in_stock,visible").in("slug", slugs);
    const serverItems = data.items.map((i) => {
      const dbp = dbProducts?.find((p) => p.slug === i.slug);
      if (!dbp || !dbp.visible) throw new Error(`Unknown product: ${i.slug}`);
      if (!dbp.in_stock) throw new Error(`Out of stock: ${dbp.name}`);
      return { slug: dbp.slug, name: dbp.name, price: Number(dbp.price), qty: i.qty };
    });
    const subtotal = serverItems.reduce((s, r) => s + r.price * r.qty, 0);
    // Load delivery rates from site_settings (admin-editable), with safe defaults
    const { data: deliverySetting } = await sb.from("site_settings").select("value").eq("key", "delivery").maybeSingle();
    const dv = (deliverySetting?.value ?? {}) as { inside_dhaka?: number; outside_dhaka?: number };
    const delivery_charge = data.district === "Dhaka" ? (dv.inside_dhaka ?? 70) : (dv.outside_dhaka ?? 130);
    const advance_paid = delivery_charge;
    const remaining_due = subtotal;
    const total = subtotal + delivery_charge;

    // Transaction-ID uniqueness is enforced by a DB UNIQUE constraint
    // (orders_transaction_id_unique). The insert below will fail with
    // Postgres code 23505 if the same transaction_id is reused.

    let code = genCode();
    for (let i = 0; i < 4; i++) {
      const { data: exists } = await sb.from("orders").select("id").eq("order_code", code).maybeSingle();
      if (!exists) break;
      code = genCode();
    }

    const insertRow = {
      order_code: code,
      customer_name: data.customer_name,
      phone: data.phone,
      address: data.address,
      district: data.district,
      notes: data.notes ?? null,
      items: serverItems,
      subtotal,
      delivery_charge,
      total,
      advance_paid,
      remaining_due,
      payment_method: data.payment_method,
      transaction_id: data.transaction_id,
      payment_screenshot_url: data.payment_screenshot_url,
      status: "pending_verification" as const,
    };
    // Insert without .select() — anon callers have no SELECT policy on orders,
    // and `return=representation` would otherwise be rejected by RLS.
    const { error } = await sb.from("orders").insert(insertRow);
    if (error) {
      if ((error as { code?: string }).code === "23505") {
        throw new Error("This transaction ID has already been used.");
      }
      throw new Error(error.message);
    }

    // Best-effort: generate a signed URL of the screenshot and email admin
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: signed } = await supabaseAdmin.storage.from("payment-screenshots").createSignedUrl(data.payment_screenshot_url, 60 * 60 * 24 * 30);
      await sendAdminEmail(insertRow as unknown as Record<string, unknown>, signed?.signedUrl ?? "");
    } catch (e) { console.error(e); }

    return { order_code: code };
  });

export const trackOrder = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => z.object({
    order_code: z.string().trim().min(4).max(20),
    phone: z.string().trim().regex(/^01[3-9]\d{8}$/, "Enter a valid phone number"),
  }).parse(d))
  .handler(async ({ data }) => {
    // Use the public RPC that requires BOTH order code AND phone, via the
    // publishable (anon) client — no admin bypass, no enumeration by code alone.
    const sb = serverClient();
    const { data: rows, error } = await sb.rpc("lookup_order", {
      _order_code: data.order_code.toUpperCase(),
      _phone: data.phone,
    });
    if (error) throw new Error(error.message);
    const row = rows?.[0];
    if (!row) return null;
    // Return only the minimum fields needed for tracking. Never return phone.
    return {
      order_code: row.order_code,
      status: row.status,
      district: row.district,
      total: row.total,
      advance_paid: row.advance_paid,
      remaining_due: row.remaining_due,
      created_at: row.created_at,
      updated_at: row.updated_at,
      admin_note: row.admin_note,
    };
  });
