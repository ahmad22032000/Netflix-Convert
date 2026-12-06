-- 002_rls_policies.sql
-- RLS aktif di semua tabel. Akses pelanggan dilakukan di server (route handler)
-- setelah sesi order divalidasi dan ditandatangani; server memakai service role.
-- Anon tidak punya policy sama sekali, jadi akses langsung ke tabel selalu ditolak.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

alter table public.orders enable row level security;
alter table public.redemptions enable row level security;
alter table public.service_updates enable row level security;
alter table public.activity_logs enable row level security;
alter table public.admin_users enable row level security;

create policy admin_all_orders on public.orders
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy admin_all_redemptions on public.redemptions
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy admin_all_service_updates on public.service_updates
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy admin_all_activity_logs on public.activity_logs
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy admin_read_admin_users on public.admin_users
  for select to authenticated
  using (public.is_admin());
