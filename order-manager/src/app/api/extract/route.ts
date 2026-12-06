import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { readSession } from "@/lib/session";
import { decryptCookie } from "@/lib/crypto";
import { generateToken, NetflixTokenError } from "@/lib/netflix-token";
import { buildDeviceLink, type DeviceKind } from "@/lib/device-link";
import { redeemSchema } from "@/lib/validations";
import { checkRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 30;

const UNAVAILABLE = "Layanan sedang tidak tersedia. Coba lagi nanti.";

export async function POST(request: Request) {
  const session = await readSession();
  if (!session) {
    return NextResponse.json({ error: "Sesi berakhir. Masukkan nomor order lagi." }, { status: 401 });
  }

  const limit = checkRateLimit(`extract:${session.orderId}`);
  if (!limit.ok) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Coba lagi sebentar lagi." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = redeemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select(
      "id, order_number, status, allowed_devices, quota_total, quota_used, service_status, starts_at, expires_at, deleted_at, netflix_cookie_enc, netflix_cookie_iv, netflix_cookie_tag"
    )
    .eq("id", session.orderId)
    .maybeSingle();

  if (!order || order.deleted_at) {
    return NextResponse.json({ error: "Sesi berakhir. Masukkan nomor order lagi." }, { status: 401 });
  }

  const now = Date.now();
  const active =
    order.status === "active" &&
    order.service_status !== "unavailable" &&
    (!order.starts_at || new Date(order.starts_at).getTime() <= now) &&
    (!order.expires_at || new Date(order.expires_at).getTime() >= now);

  if (!active) {
    return NextResponse.json({ error: UNAVAILABLE }, { status: 409 });
  }

  const device = parsed.data.device as DeviceKind;
  if (!(order.allowed_devices as string[]).includes(device)) {
    return NextResponse.json({ error: "Perangkat tidak diizinkan untuk order ini." }, { status: 409 });
  }

  if (order.quota_used >= order.quota_total) {
    return NextResponse.json({ error: "Kuota sudah habis." }, { status: 409 });
  }

  if (!order.netflix_cookie_enc || !order.netflix_cookie_iv || !order.netflix_cookie_tag) {
    return NextResponse.json({ error: UNAVAILABLE }, { status: 503 });
  }

  let token: string;
  try {
    const cookie = decryptCookie({
      enc: order.netflix_cookie_enc,
      iv: order.netflix_cookie_iv,
      tag: order.netflix_cookie_tag
    });
    token = await generateToken(cookie);
  } catch (err) {
    const code = err instanceof NetflixTokenError ? err.code : "UPSTREAM";
    // Tidak pernah mencatat cookie/nilai sensitif.
    console.error("extract failed:", code);
    return NextResponse.json({ error: UNAVAILABLE }, { status: 502 });
  }

  // Kuota baru berkurang setelah token berhasil dibuat.
  const { data, error } = await admin.rpc("redeem_quota", {
    p_order_number: order.order_number,
    p_device: device,
    p_idempotency_key: parsed.data.idempotencyKey
  });

  if (error) {
    return NextResponse.json({ error: UNAVAILABLE }, { status: 500 });
  }

  const result = data as { ok: boolean; reason?: string };
  if (!result.ok) {
    const message =
      result.reason === "quota_exhausted"
        ? "Kuota sudah habis."
        : result.reason === "device_not_allowed"
          ? "Perangkat tidak diizinkan untuk order ini."
          : UNAVAILABLE;
    return NextResponse.json({ error: message }, { status: 409 });
  }

  return NextResponse.json({ link: buildDeviceLink(device, token) });
}
