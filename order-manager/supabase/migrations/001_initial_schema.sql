-- 001_initial_schema.sql
-- Tabel inti Order Manager. Tidak ada kolom cookie/kredensial Netflix di sini.

create extension if not exists pgcrypto;

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  status text not null default 'active'
    check (status in ('active', 'inactive', 'expired', 'archived')),
  allowed_devices text[] not null default array['tv']::text[],
  quota_total integer not null default 1,
  quota_used integer not null default 0,
  service_reference text,
  service_status text not null default 'available'
    check (service_status in ('available', 'maintenance', 'unavailable')),
  starts_at timestamptz,
  expires_at timestamptz,
  customer_note text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint orders_order_number_format
    check (order_number = upper(order_number) and order_number ~ '^NF[0-9]{3,}$'),
  constraint orders_quota_total_non_negative check (quota_total >= 0),
  constraint orders_quota_used_non_negative check (quota_used >= 0),
  constraint orders_quota_used_within_total check (quota_used <= quota_total),
  constraint orders_allowed_devices_valid
    check (allowed_devices <@ array['tv', 'phone', 'laptop']::text[]
           and array_length(allowed_devices, 1) >= 1),
  constraint orders_dates_ordered
    check (expires_at is null or starts_at is null or expires_at > starts_at),
  constraint orders_service_reference_not_secret_looking
    check (service_reference is null or service_reference ~ '^REF-[A-Za-z0-9-]+$')
);

create index orders_status_idx on public.orders (status) where deleted_at is null;
create index orders_expires_at_idx on public.orders (expires_at);

create table public.redemptions (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete restrict,
  device_type text not null check (device_type in ('tv', 'phone', 'laptop')),
  idempotency_key text not null unique
    check (length(idempotency_key) between 8 and 128),
  status text not null default 'success'
    check (status in ('success', 'rejected', 'cancelled')),
  redeemed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index redemptions_order_id_idx on public.redemptions (order_id, redeemed_at desc);

create table public.service_updates (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  old_service_reference text,
  new_service_reference text,
  service_status text not null
    check (service_status in ('available', 'maintenance', 'unavailable')),
  note text,
  changed_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index service_updates_order_id_idx on public.service_updates (order_id, created_at desc);

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid,
  order_id uuid references public.orders (id) on delete set null,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index activity_logs_order_id_idx on public.activity_logs (order_id, created_at desc);
create index activity_logs_created_at_idx on public.activity_logs (created_at desc);

create table public.admin_users (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();
