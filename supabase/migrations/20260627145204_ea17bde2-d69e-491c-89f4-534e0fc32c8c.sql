ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS advance_paid numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS remaining_due numeric NOT NULL DEFAULT 0;

DROP POLICY IF EXISTS "anyone can insert orders" ON public.orders;
CREATE POLICY "anyone can insert orders" ON public.orders
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    status = 'pending_verification'
    AND char_length(customer_name) BETWEEN 2 AND 80
    AND phone ~ '^01[3-9][0-9]{8}$'
    AND char_length(address) BETWEEN 8 AND 300
    AND payment_method = ANY (ARRAY['bkash','nagad'])
    AND char_length(transaction_id) BETWEEN 4 AND 40
    AND char_length(payment_screenshot_url) BETWEEN 4 AND 500
    AND subtotal >= 0
    AND delivery_charge >= 0
    AND total >= 0
    AND advance_paid >= 0
    AND remaining_due >= 0
  );

DROP FUNCTION IF EXISTS public.lookup_order(text, text);
CREATE OR REPLACE FUNCTION public.lookup_order(_order_code text, _phone text)
 RETURNS TABLE(order_code text, status order_status, customer_name text, district text, total numeric, advance_paid numeric, remaining_due numeric, created_at timestamptz, updated_at timestamptz, admin_note text)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT o.order_code, o.status, o.customer_name, o.district, o.total, o.advance_paid, o.remaining_due, o.created_at, o.updated_at, o.admin_note
  FROM public.orders o
  WHERE o.order_code = _order_code AND o.phone = _phone
  LIMIT 1;
$$;
REVOKE EXECUTE ON FUNCTION public.lookup_order(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lookup_order(text, text) TO anon, authenticated;