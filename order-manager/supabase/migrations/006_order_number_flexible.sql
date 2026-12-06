-- 006_order_number_flexible.sql
-- Longgarkan format nomor order: NF001 (lama) atau format bebas seperti NF-2C65-12C3.

alter table public.orders drop constraint if exists orders_order_number_format;

alter table public.orders
  add constraint orders_order_number_format
  check (order_number = upper(order_number) and order_number ~ '^NF([0-9]{3,}|-[0-9A-Z]+(-[0-9A-Z]+)*)$');
