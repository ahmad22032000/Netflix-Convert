import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { readSession } from "@/lib/session";
import { ExtractPanel } from "@/components/extract-panel";
import { DEVICE_LABELS, type Device } from "@/types";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function OrderPage() {
  const session = await readSession();
  if (!session) redirect("/");

  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("order_number, status, allowed_devices, quota_total, quota_used, service_status, netflix_cookie_enc")
    .eq("id", session.orderId)
    .maybeSingle();

  if (!order) redirect("/");

  const remaining = Math.max(order.quota_total - order.quota_used, 0);
  const devices = order.allowed_devices as Device[];
  const hasCookie = order.netflix_cookie_enc !== null;

  const statusConfig = {
    active: { label: "Aktif", class: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" },
    inactive: { label: "Nonaktif", class: "bg-slate-500/10 text-slate-400 border-slate-500/20" },
    expired: { label: "Kedaluwarsa", class: "bg-destructive/10 text-destructive border-destructive/20" },
    archived: { label: "Diarsipkan", class: "bg-amber-500/10 text-amber-400 border-amber-500/20" }
  } as const;

  const statusInfo =
    statusConfig[order.status as keyof typeof statusConfig] ?? statusConfig.inactive;

  return (
    <main className="min-h-screen gradient-bg px-4 py-10">
      <div className="mx-auto max-w-md space-y-6">
        <header className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-400">Order</p>
            <h1 className="text-3xl font-bold text-white tracking-tight">{order.order_number}</h1>
          </div>
          <form action="/api/order-logout" method="post">
            <button type="submit" className="text-sm text-slate-400 hover:text-slate-200 underline-offset-2">
              Keluar
            </button>
          </form>
        </header>

        <div className="glass-panel rounded-2xl p-6 shadow-xl border border-white/10">
          <dl className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-white/5 p-4 border border-white/10">
              <dt className="text-xs font-medium text-slate-400 uppercase tracking-wider">Status</dt>
              <dd className="mt-1">
                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold border ${statusInfo.class}`}>
                  {statusInfo.label}
                </span>
              </dd>
            </div>
            <div className="rounded-xl bg-white/5 p-4 border border-white/10">
              <dt className="text-xs font-medium text-slate-400 uppercase tracking-wider">Kuota tersisa</dt>
              <dd className="mt-1 text-2xl font-bold text-white">{remaining}</dd>
            </div>
          </dl>
        </div>

        <div className="glass-panel rounded-2xl p-6 shadow-xl border border-white/10">
          <h2 className="text-sm font-semibold text-slate-300 mb-3">Perangkat diizinkan</h2>
          <ul className="flex flex-wrap gap-2">
            {devices.map((d) => (
              <li key={d} className="rounded-full bg-white/10 px-3 py-1.5 text-sm text-slate-300 border border-white/10">
                {DEVICE_LABELS[d] ?? d}
              </li>
            ))}
          </ul>
        </div>

        {hasCookie ? (
          <ExtractPanel
            devices={devices}
            remaining={remaining}
            disabled={order.service_status === "unavailable" || order.status !== "active"}
          />
        ) : (
          <div className="glass-panel rounded-2xl p-6 shadow-xl border border-white/10 text-center">
            <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Cookie belum diisi</h3>
            <p className="text-slate-400 text-sm">
              Admin perlu mengisi cookie Netflix untuk order ini agar link login bisa dibuat.
            </p>
          </div>
        )}

        <div className="glass-panel rounded-2xl p-4 shadow-xl border border-white/10">
          <p className="text-xs text-slate-500 text-center">
            {hasCookie
              ? "Link login dibuat dari cookie order ini. Buka link, lalu login di aplikasi/situs resmi Netflix."
              : "Hubungi admin agar mengisi cookie di panel admin."}
          </p>
        </div>
      </div>
    </main>
  );
}