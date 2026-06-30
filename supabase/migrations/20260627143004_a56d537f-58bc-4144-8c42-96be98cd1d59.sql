
CREATE POLICY "anyone can upload payment screenshots" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'payment-screenshots');
CREATE POLICY "admins read payment screenshots" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'payment-screenshots' AND public.has_role(auth.uid(),'admin'));
