-- 007_redemptions_cascade.sql
-- Hapus order harus menghapus riwayat redemption-nya juga (sebelumnya RESTRICT
-- membuat delete order gagal jika order pernah dipakai generate link).

alter table public.redemptions drop constraint if exists redemptions_order_id_fkey;

alter table public.redemptions
  add constraint redemptions_order_id_fkey
  foreign key (order_id) references public.orders (id) on delete cascade;
