-- 004_seed_data.sql
-- Data contoh. service_reference dummy, bukan rahasia.

insert into public.orders (order_number, status, allowed_devices, quota_total, service_reference, service_status)
values
  ('NF001', 'active', array['tv']::text[], 1, 'REF-DEMO-001', 'available'),
  ('NF002', 'active', array['phone']::text[], 1, 'REF-DEMO-002', 'available'),
  ('NF003', 'active', array['laptop']::text[], 1, 'REF-DEMO-003', 'available'),
  ('NF004', 'active', array['tv', 'phone']::text[], 1, 'REF-DEMO-004', 'available'),
  ('NF005', 'active', array['tv', 'phone', 'laptop']::text[], 1, 'REF-DEMO-005', 'available')
on conflict (order_number) do nothing;
