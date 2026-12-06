"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createOrderSchema, updateOrderSchema } from "@/lib/admin-validations";
import { saveCookie } from "@/lib/cookie-actions";

type ActionResult = { ok: true } | { ok: false; error: string };

function fail(message: string): ActionResult {
  return { ok: false, error: message };
}

async function log(
  actorId: string,
  orderId: string | null,
  action: string,
  details: Record<string, unknown>
) {
  const admin = createAdminClient();
  await admin.from("activity_logs").insert({
    actor_id: actorId,
    order_id: orderId,
    action,
    details
  });
}

export async function createOrder(form: FormData): Promise<ActionResult> {
  const adminUser = await requireAdmin();
  const parsed = createOrderSchema.safeParse({
    orderNumber: form.get("orderNumber"),
    status: form.get("status") || undefined,
    allowedDevices: form.getAll("allowedDevices"),
    quotaTotal: form.get("quotaTotal") || undefined,
    serviceReference: form.get("serviceReference") || "",
    serviceStatus: form.get("serviceStatus") || undefined,
    customerNote: form.get("customerNote") || ""
  });

  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Data tidak valid");
  }

  const v = parsed.data;
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("orders")
    .insert({
      order_number: v.orderNumber,
      status: v.status,
      allowed_devices: v.allowedDevices,
      quota_total: v.quotaTotal,
      service_reference: v.serviceReference,
      service_status: v.serviceStatus,
      customer_note: v.customerNote ?? null
    })
    .select("id")
    .single();

  if (error) {
    return fail(
      error.code === "23505" ? "Nomor order sudah dipakai." : "Gagal menyimpan order."
    );
  }

  // Cookie opsional langsung saat buat order: simpan terenkripsi, log tanpa nilai.
  const cookieInput = form.get("cookie");
  if (typeof cookieInput === "string" && cookieInput.trim()) {
    const cookieResult = await saveCookie(data.id, form);
    if (!cookieResult.ok) return fail(cookieResult.error);
  }

  await log(adminUser.id, data.id, "order.created", { order_number: v.orderNumber });
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  return { ok: true };
}

export async function updateOrder(orderId: string, form: FormData): Promise<ActionResult> {
  const adminUser = await requireAdmin();
  const parsed = updateOrderSchema.safeParse({
    status: form.get("status") || undefined,
    allowedDevices: form.getAll("allowedDevices").length ? form.getAll("allowedDevices") : undefined,
    quotaTotal: form.get("quotaTotal") || undefined,
    serviceReference: form.has("serviceReference") ? form.get("serviceReference") || "" : undefined,
    serviceStatus: form.get("serviceStatus") || undefined,
    customerNote: form.has("customerNote") ? form.get("customerNote") || "" : undefined
  });

  if (!parsed.success) {
    return fail(parsed.error.issues[0]?.message ?? "Data tidak valid");
  }

  const v = parsed.data;
  const patch: Record<string, unknown> = {};
  if (v.status !== undefined) patch.status = v.status;
  if (v.allowedDevices !== undefined) patch.allowed_devices = v.allowedDevices;
  if (v.quotaTotal !== undefined) patch.quota_total = v.quotaTotal;
  if (v.serviceReference !== undefined) patch.service_reference = v.serviceReference;
  if (v.serviceStatus !== undefined) patch.service_status = v.serviceStatus;
  if (v.customerNote !== undefined) patch.customer_note = v.customerNote;

  if (Object.keys(patch).length > 0) {
    const admin = createAdminClient();
    const { error } = await admin.from("orders").update(patch).eq("id", orderId);

    if (error) {
      return fail(error.code === "23514" ? "Kuota tidak boleh lebih kecil dari pemakaian." : "Gagal menyimpan.");
    }

    await log(adminUser.id, orderId, "order.updated", { fields: Object.keys(patch) });
  }

  // Cookie opsional: hanya diproses jika diisi.
  const cookieInput = form.get("cookie");
  if (typeof cookieInput === "string" && cookieInput.trim()) {
    const cookieResult = await saveCookie(orderId, form);
    if (!cookieResult.ok) return fail(cookieResult.error);
  }

  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteOrder(orderId: string): Promise<ActionResult> {
  const adminUser = await requireAdmin();
  const admin = createAdminClient();
  const { data } = await admin.from("orders").select("order_number").eq("id", orderId).maybeSingle();

  const { error } = await admin.from("orders").delete().eq("id", orderId);

  if (error) return fail("Gagal menghapus order.");

  await log(adminUser.id, null, "order.deleted", { order_number: data?.order_number ?? null });
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
  return { ok: true };
}

export async function adjustQuota(
  orderId: string,
  delta: number,
  note: string
): Promise<ActionResult> {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin.rpc("admin_adjust_quota", {
    p_order_id: orderId,
    p_delta: delta,
    p_note: note || null
  });

  if (error) return fail("Kuota tidak bisa diubah (cek pemakaian).");

  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  return { ok: true };
}
