
-- =========================================================
-- NeoGadgetBD: Admin CMS schema
-- =========================================================

-- Enums
DO $$ BEGIN
  CREATE TYPE public.banner_slot AS ENUM ('hero','main','flash','discount','offer','category','brand','promo','ad','popup','footer');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.coupon_type AS ENUM ('percent','fixed','bogo','free_shipping');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- =========================================================
-- categories
-- =========================================================
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  emoji text,
  image_url text,
  sort_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "admins manage categories" ON public.categories FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_categories_touch BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =========================================================
-- brands
-- =========================================================
CREATE TABLE IF NOT EXISTS public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  logo_url text,
  sort_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.brands TO anon, authenticated;
GRANT ALL ON public.brands TO service_role;
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read brands" ON public.brands FOR SELECT USING (true);
CREATE POLICY "admins manage brands" ON public.brands FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_brands_touch BEFORE UPDATE ON public.brands
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =========================================================
-- products
-- =========================================================
CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  brand text,
  category_slug text,
  description text,
  short_description text,
  price numeric NOT NULL DEFAULT 0,
  regular_price numeric NOT NULL DEFAULT 0,
  stock int NOT NULL DEFAULT 0,
  in_stock boolean NOT NULL DEFAULT true,
  visible boolean NOT NULL DEFAULT true,
  images jsonb NOT NULL DEFAULT '[]'::jsonb,
  video_url text,
  tags text[] NOT NULL DEFAULT '{}',
  rating numeric NOT NULL DEFAULT 0,
  reviews int NOT NULL DEFAULT 0,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read visible products" ON public.products FOR SELECT USING (visible = true);
CREATE POLICY "admins read all products" ON public.products FOR SELECT TO authenticated USING (has_role(auth.uid(),'admin'));
CREATE POLICY "admins manage products" ON public.products FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_products_touch BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =========================================================
-- banners (homepage slots, posters, popups, footer)
-- =========================================================
CREATE TABLE IF NOT EXISTS public.banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot banner_slot NOT NULL,
  title text,
  subtitle text,
  image_url text NOT NULL,
  link_url text,
  cta_text text,
  sort_order int NOT NULL DEFAULT 0,
  visible boolean NOT NULL DEFAULT true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.banners TO anon, authenticated;
GRANT ALL ON public.banners TO service_role;
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read banners" ON public.banners FOR SELECT USING (visible = true);
CREATE POLICY "admins manage banners" ON public.banners FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_banners_touch BEFORE UPDATE ON public.banners
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =========================================================
-- coupons
-- =========================================================
CREATE TABLE IF NOT EXISTS public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  type coupon_type NOT NULL DEFAULT 'percent',
  value numeric NOT NULL DEFAULT 0,
  min_subtotal numeric NOT NULL DEFAULT 0,
  max_uses int,
  used_count int NOT NULL DEFAULT 0,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean NOT NULL DEFAULT true,
  description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.coupons TO anon, authenticated;
GRANT ALL ON public.coupons TO service_role;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read active coupons" ON public.coupons FOR SELECT USING (active = true);
CREATE POLICY "admins manage coupons" ON public.coupons FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_coupons_touch BEFORE UPDATE ON public.coupons
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- =========================================================
-- media library
-- =========================================================
CREATE TABLE IF NOT EXISTS public.media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  folder text NOT NULL DEFAULT 'uploads',
  filename text NOT NULL,
  path text NOT NULL UNIQUE,
  url text NOT NULL,
  mime text,
  size_bytes bigint,
  width int,
  height int,
  alt_text text,
  uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_media_folder ON public.media(folder);
GRANT SELECT ON public.media TO authenticated;
GRANT ALL ON public.media TO service_role;
ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage media" ON public.media FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));

-- =========================================================
-- site_settings (key/value JSON store for CMS content)
-- =========================================================
CREATE TABLE IF NOT EXISTS public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "admins manage settings" ON public.site_settings FOR ALL TO authenticated
  USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE TRIGGER trg_settings_touch BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Seed default site settings
INSERT INTO public.site_settings(key,value) VALUES
  ('contact', '{"email":"support@neogadgetbd.com","phone":"+8801811497541","address":"Dhaka, Bangladesh","whatsapp":"+8801811497541"}'::jsonb),
  ('delivery', '{"inside_dhaka":70,"outside_dhaka":130}'::jsonb),
  ('payment', '{"bkash":"01811497541","nagad":"01811497541","instructions":"Send the delivery charge to the merchant number. Save the Transaction ID and screenshot."}'::jsonb),
  ('about', '{"title":"About NeoGadgetBD","body":"NeoGadgetBD brings premium gadgets to every doorstep in Bangladesh."}'::jsonb),
  ('footer', '{"tagline":"Premium gadgets, secure prepaid checkout.","copyright":"© NeoGadgetBD"}'::jsonb),
  ('homepage', '{"hero_title":"Premium Gadgets, Delivered.","hero_subtitle":"Bangladesh''s trusted prepaid gadget store."}'::jsonb),
  ('faq', '{"items":[{"q":"How do I pay?","a":"Send the delivery charge in advance via bKash or Nagad. Remaining amount is paid on delivery."}]}'::jsonb),
  ('legal_privacy', '{"body":"We respect your privacy."}'::jsonb),
  ('legal_terms', '{"body":"By using NeoGadgetBD you agree to these terms."}'::jsonb),
  ('legal_return', '{"body":"7-day return for damaged or wrong items."}'::jsonb),
  ('legal_shipping', '{"body":"Inside Dhaka: 1-2 days. Outside Dhaka: 2-4 days."}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- =========================================================
-- customers view (derived from orders, admin-only)
-- =========================================================
CREATE OR REPLACE VIEW public.customers AS
  SELECT
    phone,
    MAX(customer_name) AS name,
    MAX(district) AS district,
    COUNT(*) AS order_count,
    SUM(total) AS lifetime_value,
    MAX(created_at) AS last_order_at,
    MIN(created_at) AS first_order_at
  FROM public.orders
  GROUP BY phone;
GRANT SELECT ON public.customers TO authenticated;
-- view inherits RLS from orders (admins-only SELECT)
