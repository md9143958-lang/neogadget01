
DROP VIEW IF EXISTS public.customers;
CREATE VIEW public.customers
WITH (security_invoker = true) AS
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
