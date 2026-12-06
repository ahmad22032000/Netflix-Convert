"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { encryptCookie } from "@/lib/crypto";
import { z } from "zod";

type ActionResult = { ok: true } | { ok: false; error: string };

const cookieSchema = z
  .string()
  .trim()
  .min(1, "Cookie tidak boleh kosong")
  .max(20000, "Cookie terlalu panjang");

/** Simpan/ganti cookie Netflix untuk satu order. Nilai tidak pernah di-log. */
export async function saveCookie(orderId: string, form: FormData): Promise<ActionResult> {
  const adminUser = await requireAdmin();

  const parsed = cookieSchema.safeParse(form.get("cookie"));
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Cookie tidak valid" };
  }

  let encrypted;
  try {
    encrypted = encryptCookie(parsed.data);
  } catch {
    return { ok: false, error: "COOKIE_ENCRYPTION_KEY belum dikonfigurasi dengan benar." };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("orders")
    .update({
      netflix_cookie_enc: encrypted.enc,
      netflix_cookie_iv: encrypted.iv,
      netflix_cookie_tag: encrypted.tag,
      cookie_updated_at: new Date().toISOString(),
      cookie_updated_by: adminUser.id
    })
    .eq("id", orderId);

  if (error) return { ok: false, error: "Gagal menyimpan cookie." };

  // Event saja, tanpa nilai cookie.
  await admin.from("activity_logs").insert({
    actor_id: adminUser.id,
    order_id: orderId,
    action: "cookie.updated",
    details: {}
  });

  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

/** Hapus cookie dari order. */
export async function deleteCookie(orderId: string): Promise<ActionResult> {
  const adminUser = await requireAdmin();

  const admin = createAdminClient();
  const { error } = await admin
    .from("orders")
    .update({
      netflix_cookie_enc: null,
      netflix_cookie_iv: null,
      netflix_cookie_tag: null,
      cookie_updated_at: null,
      cookie_updated_by: null
    })
    .eq("id", orderId);

  if (error) return { ok: false, error: "Gagal menghapus cookie." };

  await admin.from("activity_logs").insert({
    actor_id: adminUser.id,
    order_id: orderId,
    action: "cookie.deleted",
    details: {}
  });

  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}
