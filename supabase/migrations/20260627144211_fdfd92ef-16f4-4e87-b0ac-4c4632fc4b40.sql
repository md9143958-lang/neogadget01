
REVOKE EXECUTE ON FUNCTION public.handle_new_user_role() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated;

DROP POLICY IF EXISTS "anyone can upload payment screenshots" ON storage.objects;

CREATE POLICY "restricted payment screenshot upload"
ON storage.objects
FOR INSERT
TO anon, authenticated
WITH CHECK (
  bucket_id = 'payment-screenshots'
  AND (storage.foldername(name))[1] = 'orders'
  AND octet_length(name) BETWEEN 12 AND 250
  AND lower(name) ~ '\.(jpg|jpeg|png|webp)$'
);

CREATE OR REPLACE FUNCTION public.lookup_order(_order_code text, _phone text)
RETURNS TABLE (
  order_code text,
  status order_status,
  customer_name text,
  district text,
  total numeric,
  created_at timestamptz,
  updated_at timestamptz,
  admin_note text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT o.order_code, o.status, o.customer_name, o.district, o.total, o.created_at, o.updated_at, o.admin_note
  FROM public.orders o
  WHERE o.order_code = _order_code AND o.phone = _phone
  LIMIT 1;
$$;

REVOKE EXECUTE ON FUNCTION public.lookup_order(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lookup_order(text, text) TO anon, authenticated;
