import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { orderNumberSchema } from "@/lib/validations";
import { checkRateLimit, clientKey } from "@/lib/rate-limit";
import { setSessionCookie } from "@/lib/session";

export const runtime = "nodejs";

/** Pesan tunggal agar nomor terdaftar/tidak tidak bisa dibedakan. */
const INVALID_MSG = "Nomor order tidak valid atau layanan sedang tidak tersedia.";

function backToForm(request: Request, error: string) {
  const url = new URL("/", request.url);
  url.searchParams.set("error", error);
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: Request) {
  const limit = checkRateLimit(await clientKey());
  if (!limit.ok) {
    return backToForm(request, "Terlalu banyak percobaan. Coba lagi sebentar lagi.");
  }

  const form = await request.formData();
  const parsed = orderNumberSchema.safeParse(form.get("orderNumber"));

  if (!parsed.success) {
    return backToForm(request, "Masukkan nomor order yang benar (contoh: NF001).");
  }

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, status, starts_at, expires_at, deleted_at")
    .eq("order_number", parsed.data)
    .maybeSingle();

  const now = Date.now();
  const valid =
    order &&
    !order.deleted_at &&
    order.status === "active" &&
    (!order.starts_at || new Date(order.starts_at).getTime() <= now) &&
    (!order.expires_at || new Date(order.expires_at).getTime() >= now);

  if (!valid) {
    return backToForm(request, INVALID_MSG);
  }

  await setSessionCookie(order.id);
  return NextResponse.redirect(new URL("/order", request.url), { status: 303 });
}
