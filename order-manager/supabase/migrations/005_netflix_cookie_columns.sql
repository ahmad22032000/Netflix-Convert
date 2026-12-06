-- 005_netflix_cookie_columns.sql
-- Pengecualian cookie: satu order = satu cookie Netflix, tersimpan terenkripsi.
-- Plaintext TIDAK pernah disimpan di kolom mana pun.

alter table public.orders
  add column netflix_cookie_enc text,
  add column netflix_cookie_iv text,
  add column netflix_cookie_tag text,
  add column cookie_updated_at timestamptz,
  add column cookie_updated_by uuid references auth.users(id) on delete set null;

alter table public.orders
  add constraint orders_cookie_columns_all_or_none check (
    (netflix_cookie_enc is null and netflix_cookie_iv is null and netflix_cookie_tag is null
      and cookie_updated_at is null)
    or
    (netflix_cookie_enc is not null and netflix_cookie_iv is not null
      and netflix_cookie_tag is not null and cookie_updated_at is not null)
  );
