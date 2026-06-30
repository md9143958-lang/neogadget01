
-- Remove duplicate orders by transaction_id, keeping the earliest one
DELETE FROM public.orders o
USING public.orders d
WHERE o.transaction_id = d.transaction_id
  AND o.created_at > d.created_at;

ALTER TABLE public.orders ADD CONSTRAINT orders_transaction_id_unique UNIQUE (transaction_id);

-- Coupons: drop public read, add server-side validation RPC
DROP POLICY IF EXISTS "public read active coupons" ON public.coupons;
REVOKE SELECT ON public.coupons FROM anon;

CREATE OR REPLACE FUNCTION public.validate_coupon(_code text, _subtotal numeric)
RETURNS TABLE(valid boolean, type coupon_type, value numeric, min_subtotal numeric, description text, reason text)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE c public.coupons%ROWTYPE;
BEGIN
  SELECT * INTO c FROM public.coupons WHERE code = upper(trim(_code)) LIMIT 1;
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, NULL::coupon_type, NULL::numeric, NULL::numeric, NULL::text, 'invalid'::text; RETURN;
  END IF;
  IF NOT c.active THEN
    RETURN QUERY SELECT false, NULL::coupon_type, NULL::numeric, NULL::numeric, NULL::text, 'inactive'::text; RETURN;
  END IF;
  IF c.starts_at IS NOT NULL AND now() < c.starts_at THEN
    RETURN QUERY SELECT false, NULL::coupon_type, NULL::numeric, NULL::numeric, NULL::text, 'not_started'::text; RETURN;
  END IF;
  IF c.ends_at IS NOT NULL AND now() > c.ends_at THEN
    RETURN QUERY SELECT false, NULL::coupon_type, NULL::numeric, NULL::numeric, NULL::text, 'expired'::text; RETURN;
  END IF;
  IF c.max_uses IS NOT NULL AND c.used_count >= c.max_uses THEN
    RETURN QUERY SELECT false, NULL::coupon_type, NULL::numeric, NULL::numeric, NULL::text, 'exhausted'::text; RETURN;
  END IF;
  IF _subtotal < c.min_subtotal THEN
    RETURN QUERY SELECT false, c.type, c.value, c.min_subtotal, c.description, 'min_subtotal'::text; RETURN;
  END IF;
  RETURN QUERY SELECT true, c.type, c.value, c.min_subtotal, c.description, NULL::text;
END $$;

REVOKE EXECUTE ON FUNCTION public.validate_coupon(text, numeric) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.validate_coupon(text, numeric) TO anon, authenticated;

-- Site settings: restrict public read to safe keys only
DROP POLICY IF EXISTS "public read settings" ON public.site_settings;
CREATE POLICY "public read safe settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (key = ANY (ARRAY[
    'footer','delivery','about','homepage','seo','faq',
    'legal_privacy','legal_terms','legal_return','legal_shipping'
  ]));
