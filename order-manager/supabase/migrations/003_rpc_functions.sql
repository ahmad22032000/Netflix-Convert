-- 003_rpc_functions.sql
-- Redemption atomik: satu transaksi, row lock, idempotency key unik.
-- Tidak menghasilkan cookie/token/link login Netflix apa pun.

create or replace function public.redeem_quota(
  p_order_number text,
  p_device text,
  p_idempotency_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_existing public.redemptions%rowtype;
  v_now timestamptz := now();
  v_inserted boolean := false;
begin
  -- Replay idempotent: key yang sama mengembalikan hasil sebelumnya.
  select * into v_existing
    from public.redemptions
   where idempotency_key = p_idempotency_key;

  if found then
    return jsonb_build_object(
      'ok', v_existing.status = 'success',
      'status', v_existing.status,
      'idempotent_replay', true
    );
  end if;

  select * into v_order
    from public.orders
   where order_number = upper(trim(p_order_number))
     and deleted_at is null
   for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  if v_order.status <> 'active' then
    return jsonb_build_object('ok', false, 'reason', 'inactive');
  end if;

  if (v_order.starts_at is not null and v_now < v_order.starts_at)
     or (v_order.expires_at is not null and v_now > v_order.expires_at) then
    return jsonb_build_object('ok', false, 'reason', 'expired');
  end if;

  if p_device is null or not (p_device = any (v_order.allowed_devices)) then
    return jsonb_build_object('ok', false, 'reason', 'device_not_allowed');
  end if;

  if v_order.quota_used >= v_order.quota_total then
    return jsonb_build_object('ok', false, 'reason', 'quota_exhausted');
  end if;

  insert into public.redemptions (order_id, device_type, idempotency_key, status, redeemed_at)
  values (v_order.id, p_device, p_idempotency_key, 'success', v_now)
  on conflict (idempotency_key) do nothing
  returning true into v_inserted;

  if not coalesce(v_inserted, false) then
    -- Request paralel dengan key sama menang duluan.
    select * into v_existing
      from public.redemptions
     where idempotency_key = p_idempotency_key;
    return jsonb_build_object(
      'ok', v_existing.status = 'success',
      'status', v_existing.status,
      'idempotent_replay', true
    );
  end if;

  update public.orders
     set quota_used = quota_used + 1
   where id = v_order.id;

  insert into public.activity_logs (actor_id, order_id, action, details)
  values (
    null,
    v_order.id,
    'redemption.success',
    jsonb_build_object('device', p_device, 'idempotency_key', p_idempotency_key)
  );

  return jsonb_build_object(
    'ok', true,
    'status', 'success',
    'quota_remaining', v_order.quota_total - v_order.quota_used - 1
  );
end;
$$;

revoke all on function public.redeem_quota(text, text, text) from public, anon, authenticated;
grant execute on function public.redeem_quota(text, text, text) to service_role;

-- Penyesuaian kuota oleh admin (dipanggil dari server action dengan sesi admin).
create or replace function public.admin_adjust_quota(
  p_order_id uuid,
  p_delta integer,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  if p_delta = 0 then
    return jsonb_build_object('ok', true);
  end if;

  select * into v_order
    from public.orders
   where id = p_order_id
   for update;

  if not found then
    raise exception 'order not found' using errcode = 'P0002';
  end if;

  if v_order.quota_total + p_delta < v_order.quota_used or v_order.quota_total + p_delta < 0 then
    raise exception 'quota_total cannot be lower than quota_used or 0' using errcode = '23514';
  end if;

  update public.orders
     set quota_total = quota_total + p_delta
   where id = p_order_id;

  insert into public.activity_logs (actor_id, order_id, action, details)
  values (
    auth.uid(),
    p_order_id,
    'quota.adjusted',
    jsonb_build_object('delta', p_delta, 'note', p_note)
  );

  return jsonb_build_object(
    'ok', true,
    'quota_total', v_order.quota_total + p_delta,
    'quota_used', v_order.quota_used
  );
end;
$$;

revoke all on function public.admin_adjust_quota(uuid, integer, text) from public, anon;
grant execute on function public.admin_adjust_quota(uuid, integer, text) to authenticated;
