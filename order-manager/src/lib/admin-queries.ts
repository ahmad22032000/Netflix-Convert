"use server";

import { createAdminClient } from "@/lib/supabase/admin";

// Catatan: semua fungsi di sini hanya dipanggil dari halaman yang sudah
// melewati requireAdmin(). Server action yang bisa dipanggil langsung dari
// client tetap melakukan requireAdmin() sendiri (lihat admin-actions.ts).

export async function listOrders() {
  const admin = createAdminClient();
  const { data } = await admin
    .from("orders")
    .select("id, order_number, status, allowed_devices, quota_total, quota_used, service_status, created_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });
  return { orders: data ?? [] };
}

export async function getOrder(id: string) {
  const admin = createAdminClient();
  const { data } = await admin.from("orders").select("*").eq("id", id).single();
  return { order: data };
}

export async function listActivity(orderId?: string) {
  const admin = createAdminClient();
  let q = admin.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(200);
  if (orderId) q = q.eq("order_id", orderId);
  const { data } = await q;
  return { logs: data ?? [] };
}

export async function listRedemptions(orderId?: string) {
  const admin = createAdminClient();
  let q = admin.from("redemptions").select("*").order("redeemed_at", { ascending: false }).limit(200);
  if (orderId) q = q.eq("order_id", orderId);
  const { data } = await q;
  return { redemptions: data ?? [] };
}

export async function dashboardStats() {
  const admin = createAdminClient();
  const [ordersRes, redemptionsRes] = await Promise.all([
    admin.from("orders").select("id, status, quota_total, quota_used"),
    admin.from("redemptions").select("status")
  ]);
  const orders = ordersRes.data ?? [];
  const redemptions = redemptionsRes.data ?? [];
  return {
    totalOrders: orders.length,
    activeOrders: orders.filter((o) => o.status === "active").length,
    inactiveOrders: orders.filter((o) => o.status === "inactive").length,
    expiredOrders: orders.filter((o) => o.status === "expired").length,
    totalRedemptions: redemptions.length,
    successRedemptions: redemptions.filter((r) => r.status === "success").length,
    quotaTotal: orders.reduce((s, o) => s + o.quota_total, 0),
    quotaUsed: orders.reduce((s, o) => s + o.quota_used, 0)
  };
}
