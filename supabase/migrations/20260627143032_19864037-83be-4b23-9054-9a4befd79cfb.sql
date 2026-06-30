
REVOKE EXECUTE ON FUNCTION public.touch_updated_at() FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_role() FROM public, anon, authenticated;

DROP POLICY "anyone can insert orders" ON public.orders;
CREATE POLICY "anyone can insert orders" ON public.orders FOR INSERT TO anon, authenticated
WITH CHECK (
  status = 'pending_verification'
  AND char_length(customer_name) BETWEEN 2 AND 80
  AND phone ~ '^01[3-9][0-9]{8}$'
  AND char_length(address) BETWEEN 8 AND 300
  AND payment_method IN ('bkash','nagad')
  AND char_length(transaction_id) BETWEEN 4 AND 40
  AND char_length(payment_screenshot_url) BETWEEN 4 AND 500
  AND subtotal >= 0 AND delivery_charge >= 0 AND total >= 0
);
